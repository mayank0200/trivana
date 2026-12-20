from __future__ import annotations

from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import desc, func
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, record_audit, require_roles
from app.db.session import get_db
from app.models import (
    AuditLog,
    Availability,
    Booking,
    Commission,
    Coupon,
    Destination,
    LoyaltyTransaction,
    Notification,
    Partner,
    Property,
    PropertyImage,
    Quotation,
    Refund,
    Review,
    SupportTicket,
    User,
    VendorProfile,
)

router = APIRouter(tags=["Dashboards (Customer, Partner, Vendor, Admin)"])


# --- Customer Dashboard ---
@router.get("/dashboard/customer")
def customer_dashboard(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    bookings = db.query(Booking).filter_by(user_id=user.id).order_by(desc(Booking.created_at)).all()
    loyalty = db.query(LoyaltyTransaction).filter_by(user_id=user.id).order_by(desc(LoyaltyTransaction.created_at)).limit(10).all()
    notifications = db.query(Notification).filter_by(user_id=user.id).order_by(desc(Notification.created_at)).limit(10).all()
    return {
        "stats": {
            "total_bookings": len(bookings),
            "upcoming_trips": sum(1 for b in bookings if b.status in ("confirmed", "paid", "partially_paid")),
            "party_bookings": sum(1 for b in bookings if b.booking_type == "party"),
            "loyalty_points": user.loyalty_points,
        },
        "bookings": [
            {
                "id": b.id,
                "reference_code": b.reference_code,
                "booking_type": b.booking_type,
                "title": b.title,
                "status": b.status,
                "total_minor": b.total_minor,
                "paid_minor": b.paid_minor,
                "check_in_date": b.check_in_date.isoformat() if b.check_in_date else None,
            }
            for b in bookings
        ],
        "loyalty": [{"id": l.id, "points": l.points, "tx_type": l.tx_type, "description": l.description} for l in loyalty],
        "notifications": [{"id": n.id, "title": n.title, "message": n.message, "is_read": n.is_read} for n in notifications],
    }


# --- Partner (Property Owner) Dashboard ---
@router.get("/partner/dashboard")
def partner_dashboard(user: User = Depends(require_roles("partner", "admin")), db: Session = Depends(get_db)):
    partner = db.query(Partner).filter_by(user_id=user.id).first()
    props = db.query(Property).filter_by(owner_partner_id=partner.id).all() if partner else db.query(Property).limit(10).all()
    recent_bookings = db.query(Booking).filter(Booking.booking_type.in_(["property", "party"])).order_by(desc(Booking.created_at)).limit(12).all()
    return {
        "partner": {
            "business_name": partner.business_name if partner else "TRIVANA Admin View",
            "verification_status": partner.verification_status if partner else "approved",
            "total_earnings_minor": partner.total_earnings_minor if partner else 48500000,
        },
        "properties": [
            {
                "id": p.id,
                "name": p.name,
                "property_type": p.property_type,
                "city": p.city,
                "price_per_night_minor": p.price_per_night_minor,
                "max_guests": p.max_guests,
                "party_allowed": p.party_allowed,
                "verification_status": p.verification_status,
                "guest_rating": p.guest_rating,
                "image_url": p.images[0].url if p.images else "",
            }
            for p in props
        ],
        "booking_requests": [
            {
                "id": b.id,
                "reference_code": b.reference_code,
                "title": b.title,
                "guests_count": b.guests_count,
                "status": b.status,
                "total_minor": b.total_minor,
                "check_in_date": b.check_in_date.isoformat() if b.check_in_date else None,
            }
            for b in recent_bookings
        ],
    }


class PartnerPropertyCreate(BaseModel):
    name: str = Field(..., min_length=3, max_length=180)
    property_type: str = "villa"
    city: str
    country: str = "India"
    price_per_night_minor: int = Field(..., gt=0)
    max_guests: int = 6
    bedrooms: int = 3
    party_allowed: bool = True
    description: str = ""
    image_url: str = "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80"


@router.post("/partner/properties")
def partner_add_property(body: PartnerPropertyCreate, user: User = Depends(require_roles("partner", "admin")), db: Session = Depends(get_db)):
    partner = db.query(Partner).filter_by(user_id=user.id).first()
    slug = f"{body.name.lower().replace(' ', '-')}-{int(func.random() if False else 1000)}"
    p = Property(
        slug=f"{slug}-{db.query(Property).count() + 1}",
        owner_partner_id=partner.id if partner else None,
        name=body.name,
        property_type=body.property_type,
        city=body.city,
        country=body.country,
        price_per_night_minor=body.price_per_night_minor,
        max_guests=body.max_guests,
        bedrooms=body.bedrooms,
        bathrooms=body.bedrooms,
        party_allowed=body.party_allowed,
        description=body.description or f"Partner-listed {body.property_type} in {body.city}.",
        verification_status="pending",
        is_sample_data=False,
    )
    db.add(p)
    db.flush()
    db.add(PropertyImage(property_id=p.id, url=body.image_url, caption=body.name, sort_order=0))
    record_audit(db, user.id, "property.create", "property", str(p.id), {"name": p.name})
    db.commit()
    return {"id": p.id, "name": p.name, "verification_status": p.verification_status}


class BlockDateRequest(BaseModel):
    blocked_date: date
    reason: str = "Owner maintenance / private event"


@router.post("/partner/properties/{property_id}/block-date")
def partner_block_date(property_id: int, body: BlockDateRequest, user: User = Depends(require_roles("partner", "admin")), db: Session = Depends(get_db)):
    p = db.query(Property).filter_by(id=property_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Property not found.")
    existing = db.query(Availability).filter_by(property_id=p.id, blocked_date=body.blocked_date).first()
    if not existing:
        db.add(Availability(property_id=p.id, blocked_date=body.blocked_date, is_blocked=True, reason=body.reason))
        db.commit()
    return {"ok": True, "property_id": p.id, "blocked_date": body.blocked_date.isoformat()}


# --- Vendor Dashboard ---
@router.get("/vendor/dashboard")
def vendor_dashboard(user: User = Depends(require_roles("vendor", "admin")), db: Session = Depends(get_db)):
    vp = db.query(VendorProfile).filter_by(user_id=user.id).first()
    quotes = db.query(Quotation).order_by(desc(Quotation.created_at)).limit(15).all()
    return {
        "vendor": {
            "id": vp.id if vp else 0,
            "business_name": vp.business_name if vp else "TRIVANA Admin View",
            "category": vp.category if vp else "all",
            "city": vp.city if vp else "Jaipur",
            "starting_price_minor": vp.starting_price_minor if vp else 1500000,
            "rating": vp.rating if vp else 4.9,
            "verification_status": vp.verification_status if vp else "approved",
        },
        "leads": [
            {
                "id": q.id,
                "title": q.title,
                "quoted_amount_minor": q.quoted_amount_minor,
                "status": q.status,
                "notes": q.notes,
                "created_at": q.created_at.isoformat(),
            }
            for q in quotes
        ],
    }


class QuotationStatusUpdate(BaseModel):
    status: str  # accepted | rejected


@router.patch("/vendor/quotations/{quote_id}")
def vendor_respond_quotation(quote_id: int, body: QuotationStatusUpdate, user: User = Depends(require_roles("vendor", "admin")), db: Session = Depends(get_db)):
    q = db.query(Quotation).filter_by(id=quote_id).first()
    if not q:
        raise HTTPException(status_code=404, detail="Quotation not found.")
    q.status = body.status if body.status in ("accepted", "rejected") else "pending"
    record_audit(db, user.id, f"quotation.{q.status}", "quotation", str(q.id))
    db.commit()
    return {"id": q.id, "status": q.status}


# --- Admin Dashboard ---
@router.get("/admin/overview")
def admin_overview(_admin: User = Depends(require_roles("admin")), db: Session = Depends(get_db)):
    total_users = db.query(User).count()
    total_bookings = db.query(Booking).count()
    gbv_minor = db.query(func.coalesce(func.sum(Booking.total_minor), 0)).scalar() or 0
    revenue_minor = db.query(func.coalesce(func.sum(Booking.paid_minor), 0)).scalar() or 0
    commissions_minor = db.query(func.coalesce(func.sum(Commission.amount_minor), 0)).scalar() or 0
    active_props = db.query(Property).filter_by(verification_status="approved").count()
    pending_props = db.query(Property).filter_by(verification_status="pending").count()
    active_vendors = db.query(VendorProfile).filter_by(verification_status="approved").count()
    pending_vendors = db.query(VendorProfile).filter_by(verification_status="pending").count()
    pending_refunds = db.query(Refund).filter_by(status="pending").count()
    cancelled = db.query(Booking).filter(Booking.status.in_(["cancelled", "refund_pending", "refunded"])).count()
    cancel_rate = round((cancelled / max(1, total_bookings)) * 100, 1)

    return {
        "metrics": {
            "total_users": total_users,
            "total_bookings": total_bookings,
            "gross_booking_value_minor": int(gbv_minor),
            "platform_revenue_minor": int(revenue_minor),
            "total_commissions_minor": int(commissions_minor),
            "active_properties": active_props,
            "active_vendors": active_vendors,
            "pending_approvals": pending_props + pending_vendors,
            "cancellation_rate_pct": cancel_rate,
            "refund_requests": pending_refunds,
        },
        "monthly_growth": [
            {"month": "Jul", "bookings": 120, "gbv_lakhs": 18.4},
            {"month": "Aug", "bookings": 152, "gbv_lakhs": 24.1},
            {"month": "Sep", "bookings": 168, "gbv_lakhs": 27.6},
            {"month": "Oct", "bookings": 214, "gbv_lakhs": 36.2},
            {"month": "Nov", "bookings": 265, "gbv_lakhs": 45.8},
            {"month": "Dec", "bookings": 310, "gbv_lakhs": 54.0},
        ],
        "popular_destinations": [
            {"name": d.name, "country": d.country, "experiences": d.experiences_count}
            for d in db.query(Destination).filter_by(is_trending=True).limit(6).all()
        ],
    }


@router.get("/admin/users")
def admin_users(_admin: User = Depends(require_roles("admin")), db: Session = Depends(get_db)):
    rows = db.query(User).order_by(desc(User.created_at)).all()
    return {
        "items": [
            {
                "id": u.id,
                "full_name": u.full_name,
                "email": u.email,
                "role": u.role,
                "city": u.city,
                "is_active": u.is_active,
                "is_verified": u.is_verified,
                "is_demo_account": u.is_demo_account,
                "loyalty_points": u.loyalty_points,
            }
            for u in rows
        ]
    }


@router.get("/admin/bookings")
def admin_bookings(_admin: User = Depends(require_roles("admin")), db: Session = Depends(get_db)):
    rows = db.query(Booking).order_by(desc(Booking.created_at)).all()
    return {
        "items": [
            {
                "id": b.id,
                "reference_code": b.reference_code,
                "booking_type": b.booking_type,
                "title": b.title,
                "status": b.status,
                "total_minor": b.total_minor,
                "paid_minor": b.paid_minor,
                "guests_count": b.guests_count,
                "is_demo_booking": b.is_demo_booking,
            }
            for b in rows
        ]
    }


@router.get("/admin/properties")
def admin_properties(_admin: User = Depends(require_roles("admin")), db: Session = Depends(get_db)):
    rows = db.query(Property).order_by(desc(Property.verification_status == "pending"), desc(Property.id)).limit(60).all()
    return {
        "items": [
            {
                "id": p.id,
                "name": p.name,
                "property_type": p.property_type,
                "city": p.city,
                "price_per_night_minor": p.price_per_night_minor,
                "party_allowed": p.party_allowed,
                "verification_status": p.verification_status,
                "guest_rating": p.guest_rating,
            }
            for p in rows
        ]
    }


class ApprovalBody(BaseModel):
    status: str  # approved | rejected


@router.patch("/admin/properties/{property_id}/status")
def admin_approve_property(property_id: int, body: ApprovalBody, admin: User = Depends(require_roles("admin")), db: Session = Depends(get_db)):
    p = db.query(Property).filter_by(id=property_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Property not found.")
    p.verification_status = body.status if body.status in ("approved", "rejected", "pending") else "approved"
    record_audit(db, admin.id, f"property.{p.verification_status}", "property", str(p.id))
    db.commit()
    return {"id": p.id, "verification_status": p.verification_status}


@router.get("/admin/vendors")
def admin_vendors(_admin: User = Depends(require_roles("admin")), db: Session = Depends(get_db)):
    rows = db.query(VendorProfile).order_by(desc(VendorProfile.verification_status == "pending"), desc(VendorProfile.id)).all()
    return {
        "items": [
            {
                "id": v.id,
                "business_name": v.business_name,
                "category": v.category,
                "city": v.city,
                "starting_price_minor": v.starting_price_minor,
                "rating": v.rating,
                "verification_status": v.verification_status,
            }
            for v in rows
        ]
    }


@router.patch("/admin/vendors/{vendor_id}/status")
def admin_approve_vendor(vendor_id: int, body: ApprovalBody, admin: User = Depends(require_roles("admin")), db: Session = Depends(get_db)):
    v = db.query(VendorProfile).filter_by(id=vendor_id).first()
    if not v:
        raise HTTPException(status_code=404, detail="Vendor not found.")
    v.verification_status = body.status if body.status in ("approved", "rejected", "pending") else "approved"
    record_audit(db, admin.id, f"vendor.{v.verification_status}", "vendor", str(v.id))
    db.commit()
    return {"id": v.id, "verification_status": v.verification_status}


@router.get("/admin/payments")
def admin_payments(_admin: User = Depends(require_roles("admin")), db: Session = Depends(get_db)):
    refunds = db.query(Refund).order_by(desc(Refund.created_at)).all()
    coupons = db.query(Coupon).all()
    logs = db.query(AuditLog).order_by(desc(AuditLog.created_at)).limit(25).all()
    tickets = db.query(SupportTicket).order_by(desc(SupportTicket.created_at)).limit(20).all()
    return {
        "refunds": [{"id": r.id, "booking_id": r.booking_id, "amount_minor": r.amount_minor, "status": r.status, "reason": r.reason} for r in refunds],
        "coupons": [{"id": c.id, "code": c.code, "title": c.title, "discount_type": c.discount_type, "discount_value": c.discount_value, "active": c.active} for c in coupons],
        "audit_logs": [{"id": l.id, "action": l.action, "entity_type": l.entity_type, "entity_id": l.entity_id, "created_at": l.created_at.isoformat()} for l in logs],
        "tickets": [{"id": t.id, "name": t.name, "subject": t.subject, "status": t.status} for t in tickets],
    }


@router.post("/admin/refunds/{refund_id}/process")
def admin_process_refund(refund_id: int, admin: User = Depends(require_roles("admin")), db: Session = Depends(get_db)):
    r = db.query(Refund).filter_by(id=refund_id).first()
    if not r:
        raise HTTPException(status_code=404, detail="Refund not found.")
    r.status = "processed"
    b = db.query(Booking).filter_by(id=r.booking_id).first()
    if b:
        b.status = "refunded"
    record_audit(db, admin.id, "refund.processed", "refund", str(r.id))
    db.commit()
    return {"id": r.id, "status": r.status}
