from __future__ import annotations

from datetime import date
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy import asc, desc, or_
from sqlalchemy.orm import Session

from app.api.deps import get_optional_user
from app.db.session import get_db
from app.models import EventService, EventVenue, PartyCustomization, PartyPackage, Quotation, User, VendorProfile

router = APIRouter(prefix="/parties", tags=["Parties & Vendors"])


def _serialize_venue(v: EventVenue) -> dict:
    return {
        "id": v.id,
        "name": v.name,
        "venue_type": v.venue_type,
        "city": v.city,
        "address": v.address,
        "capacity": v.capacity,
        "indoor_outdoor": v.indoor_outdoor,
        "overnight_stay_available": v.overnight_stay_available,
        "base_price_minor": v.base_price_minor,
        "security_deposit_minor": v.security_deposit_minor,
        "currency": v.currency,
        "rating": v.rating,
        "review_count": v.review_count,
        "noise_limit_note": v.noise_limit_note,
        "available_today": v.available_today,
        "setup_time_hours": v.setup_time_hours,
        "available_slots": v.available_slots_json or [],
        "distance_km": v.distance_km,
        "instant_booking": v.instant_booking,
        "image_url": v.image_url,
        "gallery": v.gallery_json or [],
        "description": v.description,
        "is_sample_data": v.is_sample_data,
    }


@router.get("/venues")
def list_venues(
    city: Optional[str] = None,
    venue_type: Optional[str] = None,
    min_guests: Optional[int] = None,
    max_budget: Optional[int] = None,
    available_today: Optional[bool] = None,
    overnight_only: Optional[bool] = None,
    db: Session = Depends(get_db),
):
    query = db.query(EventVenue)
    if city:
        query = query.filter(EventVenue.city.ilike(f"%{city.strip()}%"))
    if venue_type and venue_type != "all":
        query = query.filter(EventVenue.venue_type == venue_type)
    if min_guests is not None:
        query = query.filter(EventVenue.capacity >= min_guests)
    if max_budget is not None:
        query = query.filter(EventVenue.base_price_minor <= max_budget)
    if available_today is True:
        query = query.filter(EventVenue.available_today == True)  # noqa: E712
    if overnight_only is True:
        query = query.filter(EventVenue.overnight_stay_available == True)  # noqa: E712
    rows = query.order_by(desc(EventVenue.rating), asc(EventVenue.distance_km)).all()
    return {"items": [_serialize_venue(v) for v in rows], "total": len(rows)}


@router.get("/now")
def party_now(
    city: Optional[str] = None,
    guests: Optional[int] = None,
    max_budget: Optional[int] = None,
    db: Session = Depends(get_db),
):
    vq = db.query(EventVenue).filter(EventVenue.available_today == True)  # noqa: E712
    pq = db.query(PartyPackage).filter(PartyPackage.available_today == True)  # noqa: E712
    if city:
        vq = vq.filter(EventVenue.city.ilike(f"%{city.strip()}%"))
        pq = pq.filter(PartyPackage.city.ilike(f"%{city.strip()}%"))
    if guests:
        vq = vq.filter(EventVenue.capacity >= guests)
        pq = pq.filter(PartyPackage.guest_capacity >= guests)
    if max_budget:
        vq = vq.filter(EventVenue.base_price_minor <= max_budget)
        pq = pq.filter(PartyPackage.price_minor <= max_budget)
    venues = vq.order_by(asc(EventVenue.distance_km)).all()
    packages = pq.all()
    return {
        "venues": [_serialize_venue(v) for v in venues],
        "packages": [
            {
                "id": p.id,
                "title": p.title,
                "occasion": p.occasion,
                "city": p.city,
                "theme": p.theme,
                "guest_capacity": p.guest_capacity,
                "duration_hours": p.duration_hours,
                "price_minor": p.price_minor,
                "setup_time_hours": p.setup_time_hours,
                "includes_stay": p.includes_stay,
                "included_services": p.included_services_json or [],
                "image_url": p.image_url,
                "description": p.description,
                "is_sample_data": p.is_sample_data,
            }
            for p in packages
        ],
        "notice": "Instant Party Now shows demo same-day availability. Non-instant venues offer request-to-book (~15 min demo SLA).",
    }


@router.get("/services")
def list_event_services(db: Session = Depends(get_db)):
    rows = db.query(EventService).filter(EventService.active == True).all()  # noqa: E712
    return {
        "items": [
            {
                "id": s.id,
                "code": s.code,
                "name": s.name,
                "category": s.category,
                "description": s.description,
                "price_minor": s.price_minor,
                "pricing_unit": s.pricing_unit,
                "currency": s.currency,
                "available_same_day": s.available_same_day,
                "icon_name": s.icon_name,
            }
            for s in rows
        ]
    }


@router.get("/packages")
def list_party_packages(city: Optional[str] = None, occasion: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(PartyPackage)
    if city:
        query = query.filter(PartyPackage.city.ilike(f"%{city.strip()}%"))
    if occasion and occasion != "all":
        query = query.filter(PartyPackage.occasion.ilike(f"%{occasion.strip()}%"))
    rows = query.all()
    return {
        "items": [
            {
                "id": p.id,
                "title": p.title,
                "occasion": p.occasion,
                "city": p.city,
                "theme": p.theme,
                "guest_capacity": p.guest_capacity,
                "duration_hours": p.duration_hours,
                "price_minor": p.price_minor,
                "available_today": p.available_today,
                "setup_time_hours": p.setup_time_hours,
                "includes_stay": p.includes_stay,
                "included_services": p.included_services_json or [],
                "image_url": p.image_url,
                "description": p.description,
                "is_sample_data": p.is_sample_data,
            }
            for p in rows
        ]
    }


@router.get("/vendors")
def list_vendors(city: Optional[str] = None, category: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(VendorProfile).filter(VendorProfile.verification_status == "approved")
    if city:
        query = query.filter(VendorProfile.city.ilike(f"%{city.strip()}%"))
    if category and category != "all":
        query = query.filter(VendorProfile.category == category)
    rows = query.order_by(desc(VendorProfile.rating)).all()
    return {
        "items": [
            {
                "id": v.id,
                "business_name": v.business_name,
                "category": v.category,
                "city": v.city,
                "service_areas": v.service_areas_json or [],
                "description": v.description,
                "starting_price_minor": v.starting_price_minor,
                "rating": v.rating,
                "review_count": v.review_count,
                "portfolio_images": v.portfolio_images_json or [],
                "available_same_day": v.available_same_day,
                "is_sample_data": v.is_sample_data,
            }
            for v in rows
        ],
        "total": len(rows),
    }


class PartyEstimateRequest(BaseModel):
    venue_id: Optional[int] = None
    venue_type: str = "villa"
    guest_count: int = Field(20, ge=2, le=500)
    overnight_stay: bool = False
    selected_service_codes: List[str] = []
    food_type: str = "vegetarian"  # vegetarian | non_vegetarian | jain | vegan | custom
    food_courses: List[str] = ["snacks", "main_course", "desserts", "mocktails"]


def _calculate_party_pricing(body: PartyEstimateRequest, db: Session) -> dict:
    venue_cost = 1999900
    security_deposit = 500000
    venue_name = f"Curated {body.venue_type.title()} Venue"
    if body.venue_id:
        v = db.query(EventVenue).filter_by(id=body.venue_id).first()
        if v:
            venue_cost = v.base_price_minor
            security_deposit = v.security_deposit_minor
            venue_name = v.name
            if body.guest_count > v.capacity:
                raise HTTPException(
                    status_code=400,
                    detail=f"Selected venue '{v.name}' supports up to {v.capacity} guests. Reduce guest count or choose a larger venue.",
                )
    if body.overnight_stay:
        venue_cost += 800000

    services = db.query(EventService).filter(EventService.code.in_(body.selected_service_codes)).all() if body.selected_service_codes else []
    decor_cost = 0
    entertainment_cost = 0
    extra_services_cost = 0
    line_items = [{"label": venue_name, "amount_minor": venue_cost}]

    for s in services:
        cost = s.price_minor * body.guest_count if s.pricing_unit == "per_person" else s.price_minor
        line_items.append({"label": s.name, "amount_minor": cost})
        if s.category == "decoration":
            decor_cost += cost
        elif s.category in ("dj", "music", "singer", "host"):
            entertainment_cost += cost
        elif s.category != "catering":
            extra_services_cost += cost

    per_guest_food = 45000 + len(body.food_courses) * 18000
    if body.food_type == "non_vegetarian":
        per_guest_food += 22000
    elif body.food_type == "vegan":
        per_guest_food += 15000
    food_cost = per_guest_food * body.guest_count
    line_items.append({"label": f"Food Menu ({body.food_type.replace('_', ' ').title()}, {len(body.food_courses)} courses)", "amount_minor": food_cost})

    subtotal = venue_cost + decor_cost + entertainment_cost + extra_services_cost + food_cost
    platform_fee = int(subtotal * 0.03)
    taxes = int((subtotal + platform_fee) * 0.18)
    total = subtotal + platform_fee + taxes
    return {
        "venue_cost_minor": venue_cost,
        "decoration_cost_minor": decor_cost,
        "food_cost_minor": food_cost,
        "entertainment_cost_minor": entertainment_cost,
        "additional_services_minor": extra_services_cost,
        "platform_charges_minor": platform_fee,
        "taxes_minor": taxes,
        "security_deposit_minor": security_deposit,
        "subtotal_minor": subtotal,
        "total_minor": total,
        "per_person_minor": total // max(1, body.guest_count),
        "line_items": line_items,
    }


@router.post("/estimate")
def estimate_party(body: PartyEstimateRequest, db: Session = Depends(get_db)):
    return _calculate_party_pricing(body, db)


class PartyCustomizationSave(PartyEstimateRequest):
    occasion: str
    city: str
    event_date: date
    start_time: str = "18:00"
    end_time: str = "23:30"
    budget_minor: int = 5000000
    indoor_outdoor: str = "both"
    theme: str = "Luxury"
    special_notes: str = ""
    request_quote_only: bool = False


@router.post("/customizations")
def save_party_customization(
    body: PartyCustomizationSave,
    user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    breakdown = _calculate_party_pricing(body, db)
    cust = PartyCustomization(
        user_id=user.id if user else None,
        venue_id=body.venue_id,
        occasion=body.occasion,
        city=body.city,
        event_date=body.event_date,
        start_time=body.start_time,
        end_time=body.end_time,
        guest_count=body.guest_count,
        budget_minor=body.budget_minor,
        indoor_outdoor=body.indoor_outdoor,
        overnight_stay=body.overnight_stay,
        venue_type=body.venue_type,
        selected_service_codes_json=body.selected_service_codes,
        theme=body.theme,
        food_menu_json={"type": body.food_type, "courses": body.food_courses},
        pricing_breakdown_json=breakdown,
        status="quote_requested" if body.request_quote_only else "saved",
        special_notes=body.special_notes,
    )
    db.add(cust)
    db.flush()
    if body.request_quote_only:
        first_vendor = db.query(VendorProfile).first()
        db.add(
            Quotation(
                vendor_id=first_vendor.id if first_vendor else None,
                user_id=user.id if user else None,
                party_customization_id=cust.id,
                title=f"{body.occasion} in {body.city} ({body.guest_count} guests)",
                quoted_amount_minor=breakdown["total_minor"],
                notes=body.special_notes or "Custom quote requested from 8-step party planner.",
                status="pending",
            )
        )
    db.commit()
    db.refresh(cust)
    return {"id": cust.id, "status": cust.status, "pricing": breakdown}
