from __future__ import annotations

import secrets
from datetime import date, datetime, timedelta, timezone
from typing import List, Optional

from fastapi import APIRouter, Depends, Header, HTTPException, Request, status
from pydantic import BaseModel, Field
from sqlalchemy import desc
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, record_audit
from app.core.cache import cache
from app.core.config import settings
from app.core.security import generate_reference
from app.db.session import get_db
from app.models import (
    Activity,
    Booking,
    BookingGuest,
    BookingItem,
    Commission,
    Coupon,
    EventService,
    EventVenue,
    InventoryHold,
    Invoice,
    LoyaltyTransaction,
    Notification,
    PartyPackage,
    Payment,
    PaymentSplit,
    Property,
    Refund,
    Transportation,
    TravelPackage,
    User,
)
from app.providers.adapters import create_payment_order, send_notification_event, verify_payment_webhook

router = APIRouter(prefix="/bookings", tags=["Bookings, Checkout & Payments"])


class HoldRequest(BaseModel):
    resource_type: str  # property | venue | transport | activity
    resource_id: int
    start_date: date
    end_date: date
    quantity: int = 1


@router.post("/holds")
def create_hold(body: HoldRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    lock_key = f"hold:{body.resource_type}:{body.resource_id}:{body.start_date.isoformat()}"
    if not cache.acquire_lock(lock_key, ttl_seconds=10):
        raise HTTPException(status_code=409, detail="Another customer is holding this slot right now. Please retry shortly.")
    try:
        now = datetime.now(timezone.utc)
        # Expire old holds
        db.query(InventoryHold).filter(InventoryHold.status == "active", InventoryHold.expires_at < now).update({"status": "expired"})
        expires = now + timedelta(minutes=settings.HOLD_TTL_MINUTES)
        hold = InventoryHold(
            hold_token=secrets.token_hex(12),
            resource_type=body.resource_type,
            resource_id=body.resource_id,
            start_date=body.start_date,
            end_date=body.end_date,
            quantity=body.quantity,
            user_id=user.id,
            status="active",
            expires_at=expires,
        )
        db.add(hold)
        db.commit()
        return {"hold_token": hold.hold_token, "expires_at": expires.isoformat(), "ttl_minutes": settings.HOLD_TTL_MINUTES}
    finally:
        cache.release_lock(lock_key)


class CreateBookingItemIn(BaseModel):
    item_type: str  # property | package | party_package | venue | event_service | transport | activity
    item_ref_id: int
    quantity: int = Field(1, ge=1, le=50)
    nights: int = Field(1, ge=1, le=60)


class CreateBookingRequest(BaseModel):
    booking_type: str  # property | package | party | transport | activity | combo | mystery
    title: Optional[str] = None
    check_in_date: Optional[date] = None
    check_out_date: Optional[date] = None
    guests_count: int = Field(2, ge=1, le=200)
    coupon_code: Optional[str] = None
    special_requests: str = ""
    hold_token: Optional[str] = None
    items: List[CreateBookingItemIn]
    guest_name: Optional[str] = None
    guest_email: Optional[str] = None
    guest_phone: Optional[str] = None
    split_members: List[dict] = []  # [{"name": "...", "email": "..."}]


def _resolve_server_price(item: CreateBookingItemIn, guests: int, db: Session) -> tuple[str, int, int]:
    """Always calculate prices server-side from database inventory."""
    t = item.item_type
    if t == "property":
        p = db.query(Property).filter_by(id=item.item_ref_id).first()
        if not p:
            raise HTTPException(status_code=404, detail=f"Property {item.item_ref_id} not found.")
        return p.name, p.price_per_night_minor, p.price_per_night_minor * item.nights * item.quantity
    if t == "package":
        pk = db.query(TravelPackage).filter_by(id=item.item_ref_id).first()
        if not pk:
            raise HTTPException(status_code=404, detail=f"Package {item.item_ref_id} not found.")
        return pk.title, pk.price_per_person_minor, pk.price_per_person_minor * guests
    if t == "party_package":
        pp = db.query(PartyPackage).filter_by(id=item.item_ref_id).first()
        if not pp:
            raise HTTPException(status_code=404, detail=f"Party package {item.item_ref_id} not found.")
        return pp.title, pp.price_minor, pp.price_minor * item.quantity
    if t == "venue":
        v = db.query(EventVenue).filter_by(id=item.item_ref_id).first()
        if not v:
            raise HTTPException(status_code=404, detail=f"Venue {item.item_ref_id} not found.")
        return v.name, v.base_price_minor, v.base_price_minor * item.quantity
    if t == "event_service":
        s = db.query(EventService).filter_by(id=item.item_ref_id).first()
        if not s:
            raise HTTPException(status_code=404, detail=f"Service {item.item_ref_id} not found.")
        mult = guests if s.pricing_unit == "per_person" else item.quantity
        return s.name, s.price_minor, s.price_minor * mult
    if t == "transport":
        tr = db.query(Transportation).filter_by(id=item.item_ref_id).first()
        if not tr:
            raise HTTPException(status_code=404, detail=f"Transport {item.item_ref_id} not found.")
        return f"{tr.provider_name} ({tr.origin} → {tr.destination})", tr.price_minor, tr.price_minor * guests
    if t == "activity":
        a = db.query(Activity).filter_by(id=item.item_ref_id).first()
        if not a:
            raise HTTPException(status_code=404, detail=f"Activity {item.item_ref_id} not found.")
        return a.title, a.price_per_person_minor, a.price_per_person_minor * guests
    raise HTTPException(status_code=400, detail=f"Unsupported item type: {t}")


def _apply_coupon(code: Optional[str], subtotal: int, db: Session) -> tuple[int, Optional[str]]:
    if not code:
        return 0, None
    c = db.query(Coupon).filter(Coupon.code == code.strip().upper(), Coupon.active == True).first()  # noqa: E712
    if not c or subtotal < c.min_order_minor:
        return 0, None
    if c.discount_type == "percent":
        disc = min(c.max_discount_minor, int(subtotal * c.discount_value / 100))
    else:
        disc = min(subtotal, c.discount_value)
    return disc, c.code


def _serialize_booking(b: Booking, db: Session) -> dict:
    inv = db.query(Invoice).filter_by(booking_id=b.id).first()
    refunds = db.query(Refund).filter_by(booking_id=b.id).all()
    return {
        "id": b.id,
        "reference_code": b.reference_code,
        "booking_type": b.booking_type,
        "title": b.title,
        "status": b.status,
        "check_in_date": b.check_in_date.isoformat() if b.check_in_date else None,
        "check_out_date": b.check_out_date.isoformat() if b.check_out_date else None,
        "guests_count": b.guests_count,
        "subtotal_minor": b.subtotal_minor,
        "taxes_minor": b.taxes_minor,
        "fees_minor": b.fees_minor,
        "discount_minor": b.discount_minor,
        "total_minor": b.total_minor,
        "paid_minor": b.paid_minor,
        "currency": b.currency,
        "coupon_code": b.coupon_code,
        "cancellation_policy": b.cancellation_policy,
        "special_requests": b.special_requests,
        "is_demo_booking": b.is_demo_booking,
        "hold_expires_at": b.hold_expires_at.isoformat() if b.hold_expires_at else None,
        "created_at": b.created_at.isoformat(),
        "items": [
            {
                "id": it.id,
                "item_type": it.item_type,
                "title": it.title,
                "quantity": it.quantity,
                "unit_price_minor": it.unit_price_minor,
                "total_price_minor": it.total_price_minor,
            }
            for it in b.items
        ],
        "payments": [
            {
                "id": p.id,
                "gateway": p.gateway,
                "gateway_payment_id": p.gateway_payment_id,
                "method": p.method,
                "amount_minor": p.amount_minor,
                "status": p.status,
                "is_sandbox": p.is_sandbox,
            }
            for p in b.payments
        ],
        "splits": [
            {
                "id": sp.id,
                "member_name": sp.member_name,
                "member_email": sp.member_email,
                "amount_minor": sp.amount_minor,
                "payment_link_token": sp.payment_link_token,
                "status": sp.status,
            }
            for sp in b.splits
        ],
        "invoice": {
            "invoice_number": inv.invoice_number,
            "issued_at": inv.issued_at.isoformat(),
        } if inv else None,
        "refunds": [
            {"id": r.id, "amount_minor": r.amount_minor, "status": r.status, "reason": r.reason}
            for r in refunds
        ],
    }


@router.post("", status_code=status.HTTP_201_CREATED)
def create_booking(body: CreateBookingRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if not body.items:
        raise HTTPException(status_code=400, detail="At least one booking item is required.")

    subtotal = 0
    resolved_items = []
    for it in body.items:
        label, unit, line_total = _resolve_server_price(it, body.guests_count, db)
        subtotal += line_total
        resolved_items.append((it, label, unit, line_total))

    discount, applied_coupon = _apply_coupon(body.coupon_code, subtotal, db)
    taxable = max(0, subtotal - discount)
    taxes = int(taxable * 0.12)
    fees = 0
    total = taxable + taxes + fees

    ref = generate_reference("TRV")
    hold_expires = datetime.now(timezone.utc) + timedelta(minutes=settings.HOLD_TTL_MINUTES)

    booking = Booking(
        reference_code=ref,
        user_id=user.id,
        booking_type=body.booking_type,
        title=body.title or resolved_items[0][1],
        status="pending_payment",
        check_in_date=body.check_in_date,
        check_out_date=body.check_out_date,
        guests_count=body.guests_count,
        subtotal_minor=subtotal,
        taxes_minor=taxes,
        fees_minor=fees,
        discount_minor=discount,
        total_minor=total,
        paid_minor=0,
        currency="INR",
        coupon_code=applied_coupon,
        special_requests=body.special_requests,
        is_demo_booking=settings.DEMO_MODE,
        hold_expires_at=hold_expires,
    )
    db.add(booking)
    db.flush()

    for it, label, unit, line_total in resolved_items:
        db.add(
            BookingItem(
                booking_id=booking.id,
                item_type=it.item_type,
                item_ref_id=it.item_ref_id,
                title=label,
                quantity=it.quantity,
                unit_price_minor=unit,
                total_price_minor=line_total,
            )
        )

    db.add(
        BookingGuest(
            booking_id=booking.id,
            full_name=body.guest_name or user.full_name,
            email=body.guest_email or user.email,
            phone=body.guest_phone or (user.phone or ""),
        )
    )

    if body.split_members:
        per = total // len(body.split_members)
        for m in body.split_members:
            db.add(
                PaymentSplit(
                    booking_id=booking.id,
                    member_name=m.get("name", "Friend"),
                    member_email=m.get("email", ""),
                    amount_minor=per,
                    payment_link_token=secrets.token_hex(8),
                    status="pending",
                )
            )

    if body.hold_token:
        hold = db.query(InventoryHold).filter_by(hold_token=body.hold_token).first()
        if hold:
            hold.status = "converted"

    record_audit(db, user.id, "booking.create", "booking", ref, {"total_minor": total})
    db.commit()
    db.refresh(booking)
    return _serialize_booking(booking, db)


class PayBookingRequest(BaseModel):
    gateway: str = "razorpay"  # razorpay | stripe
    method: str = "upi"  # upi | card | netbanking | split | payment_link
    idempotency_key: str
    amount_minor: Optional[int] = None


@router.post("/{booking_id}/pay")
def pay_booking(
    booking_id: int,
    body: PayBookingRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    booking = db.query(Booking).filter_by(id=booking_id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found.")
    if booking.user_id != user.id and user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to pay for this booking.")

    # Idempotency check (prevents duplicate charges)
    existing_pay = db.query(Payment).filter_by(idempotency_key=body.idempotency_key).first()
    if existing_pay:
        return {"duplicate_prevented": True, "booking": _serialize_booking(booking, db)}

    if booking.status in ("confirmed", "paid", "completed"):
        return {"already_paid": True, "booking": _serialize_booking(booking, db)}

    remaining = max(0, booking.total_minor - booking.paid_minor)
    pay_amount = body.amount_minor if body.amount_minor and body.amount_minor <= remaining else remaining
    if pay_amount <= 0:
        raise HTTPException(status_code=400, detail="Nothing left to pay on this booking.")

    order = create_payment_order(pay_amount, booking.currency, body.method, body.gateway)
    payment = Payment(
        booking_id=booking.id,
        user_id=user.id,
        gateway=order.gateway,
        gateway_order_id=order.gateway_order_id,
        gateway_payment_id=f"pay_trv_{secrets.token_hex(6)}",
        idempotency_key=body.idempotency_key,
        method=body.method,
        amount_minor=pay_amount,
        currency=booking.currency,
        status="succeeded",
        is_sandbox=order.is_sandbox,
    )
    db.add(payment)
    booking.paid_minor += pay_amount

    if booking.paid_minor >= booking.total_minor:
        booking.status = "confirmed"
        # Invoice & commission
        if not db.query(Invoice).filter_by(booking_id=booking.id).first():
            db.add(
                Invoice(
                    booking_id=booking.id,
                    invoice_number=f"INV-{booking.reference_code}",
                    subtotal_minor=booking.subtotal_minor,
                    taxes_minor=booking.taxes_minor,
                    discount_minor=booking.discount_minor,
                    total_minor=booking.total_minor,
                    currency=booking.currency,
                )
            )
        db.add(Commission(booking_id=booking.id, recipient_type="platform", rate_bps=1200, amount_minor=int(booking.subtotal_minor * 0.12)))
        reward_pts = max(100, booking.total_minor // 10000)
        user.loyalty_points += reward_pts
        db.add(LoyaltyTransaction(user_id=user.id, points=reward_pts, tx_type="earn", description=f"Earned on {booking.reference_code}"))
        db.add(Notification(user_id=user.id, title=f"Booking Confirmed: {booking.reference_code}", message=f"{booking.title} is confirmed (demo sandbox).", category="booking"))
        send_notification_event("email", user.email, f"TRIVANA Confirmation {booking.reference_code}", f"Your booking {booking.title} is confirmed.")
    else:
        booking.status = "partially_paid"

    record_audit(db, user.id, "payment.succeeded", "payment", payment.gateway_payment_id, {"booking": booking.reference_code, "amount_minor": pay_amount})
    db.commit()
    db.refresh(booking)
    return {"duplicate_prevented": False, "booking": _serialize_booking(booking, db), "sandbox": order.is_sandbox}


@router.post("/webhooks/{gateway}")
async def payment_webhook(
    gateway: str,
    request: Request,
    x_trivana_signature: str = Header(default=""),
):
    raw = await request.body()
    if not verify_payment_webhook(gateway, raw, x_trivana_signature):
        raise HTTPException(status_code=400, detail="Invalid webhook signature.")
    return {"ok": True, "gateway": gateway, "verified": True}


@router.get("/mine")
def my_bookings(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = db.query(Booking).filter_by(user_id=user.id).order_by(desc(Booking.created_at)).all()
    return {"items": [_serialize_booking(b, db) for b in rows]}


@router.get("/{booking_id}")
def get_booking(booking_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    b = db.query(Booking).filter_by(id=booking_id).first()
    if not b:
        raise HTTPException(status_code=404, detail="Booking not found.")
    if b.user_id != user.id and user.role not in ("admin", "partner", "vendor"):
        raise HTTPException(status_code=403, detail="Access denied.")
    return _serialize_booking(b, db)


class CancelRequest(BaseModel):
    reason: str = "Change of travel plans"


@router.post("/{booking_id}/cancel")
def cancel_booking(booking_id: int, body: CancelRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    b = db.query(Booking).filter_by(id=booking_id).first()
    if not b:
        raise HTTPException(status_code=404, detail="Booking not found.")
    if b.user_id != user.id and user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to cancel this booking.")
    if b.status in ("cancelled", "refunded"):
        return _serialize_booking(b, db)

    # Calculate refund according to demo policy: 100% if >2 days out, else 75%
    refund_amount = 0
    if b.paid_minor > 0:
        days_until = (b.check_in_date - date.today()).days if b.check_in_date else 5
        refund_amount = b.paid_minor if days_until >= 2 else int(b.paid_minor * 0.75)
        db.add(
            Refund(
                booking_id=b.id,
                amount_minor=refund_amount,
                currency=b.currency,
                reason=body.reason,
                status="pending",
                gateway_refund_id=f"rfnd_demo_{secrets.token_hex(5)}",
            )
        )
        b.status = "refund_pending"
    else:
        b.status = "cancelled"

    record_audit(db, user.id, "booking.cancel", "booking", b.reference_code, {"refund_minor": refund_amount})
    db.commit()
    db.refresh(b)
    return _serialize_booking(b, db)
