from __future__ import annotations

from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy import asc, desc, or_
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.config import settings
from app.db.session import get_db
from app.models import (
    Activity,
    Availability,
    Coupon,
    Destination,
    InventoryHold,
    Offer,
    Property,
    Review,
    SupportTicket,
    Transportation,
    TravelPackage,
    User,
    Wishlist,
)
from app.providers.adapters import get_fx_rates, get_weather_hint, provider_status_summary

router = APIRouter(tags=["Catalog & Discovery"])


def _serialize_destination(d: Destination) -> dict:
    return {
        "id": d.id,
        "slug": d.slug,
        "name": d.name,
        "state_or_region": d.state_or_region,
        "country": d.country,
        "is_international": d.is_international,
        "is_trending": d.is_trending,
        "tagline": d.tagline,
        "description": d.description,
        "hero_image_url": d.hero_image_url,
        "starting_price_minor": d.starting_price_minor,
        "currency": d.currency,
        "recommended_days": d.recommended_days,
        "best_season": d.best_season,
        "latitude": d.latitude,
        "longitude": d.longitude,
        "experiences_count": d.experiences_count,
        "visa_info_note": d.visa_info_note,
        "visa_source_url": d.visa_source_url,
        "visa_last_updated": d.visa_last_updated,
        "tags": d.tags_json or [],
    }


def _serialize_property_card(p: Property) -> dict:
    images = [img.url for img in p.images] if p.images else []
    amenities = [a.name for a in p.amenities] if p.amenities else []
    taxes = int(p.price_per_night_minor * 0.12)
    return {
        "id": p.id,
        "slug": p.slug,
        "name": p.name,
        "property_type": p.property_type,
        "city": p.city,
        "country": p.country,
        "address": p.address,
        "star_rating": p.star_rating,
        "guest_rating": p.guest_rating,
        "review_count": p.review_count,
        "price_per_night_minor": p.price_per_night_minor,
        "original_price_minor": p.original_price_minor,
        "taxes_minor": taxes,
        "total_per_night_minor": p.price_per_night_minor + taxes,
        "security_deposit_minor": p.security_deposit_minor,
        "event_charge_minor": p.event_charge_minor,
        "currency": p.currency,
        "max_guests": p.max_guests,
        "bedrooms": p.bedrooms,
        "bathrooms": p.bathrooms,
        "distance_km": p.distance_km,
        "latitude": p.latitude,
        "longitude": p.longitude,
        "cancellation_policy": p.cancellation_policy,
        "free_cancellation": p.free_cancellation,
        "breakfast_included": p.breakfast_included,
        "has_pool": p.has_pool,
        "private_pool": p.private_pool,
        "has_wifi": p.has_wifi,
        "has_parking": p.has_parking,
        "pet_friendly": p.pet_friendly,
        "party_allowed": p.party_allowed,
        "couple_friendly": p.couple_friendly,
        "mountain_view": p.mountain_view,
        "beach_access": p.beach_access,
        "instant_booking": p.instant_booking,
        "accessible": p.accessible,
        "verification_status": p.verification_status,
        "is_featured": p.is_featured,
        "is_sample_data": p.is_sample_data,
        "image_url": images[0] if images else "",
        "images": images,
        "amenities": amenities,
    }


@router.get("/meta/config")
def get_meta_config():
    return {
        "brand": "TRIVANA",
        "tagline": "Travel. Stay. Celebrate.",
        "secondary_tagline": "One Platform. Endless Experiences.",
        "demo_mode": settings.DEMO_MODE,
        "fx": get_fx_rates(),
        "providers": provider_status_summary(),
    }


@router.get("/meta/weather")
def get_weather(city: str = Query(..., min_length=2)):
    return get_weather_hint(city)


@router.get("/destinations")
def list_destinations(
    international: Optional[bool] = None,
    trending: Optional[bool] = None,
    q: Optional[str] = None,
    limit: int = Query(60, ge=1, le=100),
    db: Session = Depends(get_db),
):
    query = db.query(Destination)
    if international is not None:
        query = query.filter(Destination.is_international == international)
    if trending is not None:
        query = query.filter(Destination.is_trending == trending)
    if q:
        like = f"%{q.strip()}%"
        query = query.filter(or_(Destination.name.ilike(like), Destination.country.ilike(like), Destination.state_or_region.ilike(like)))
    rows = query.order_by(desc(Destination.is_trending), asc(Destination.name)).limit(limit).all()
    return {"items": [_serialize_destination(d) for d in rows], "total": len(rows)}


@router.get("/destinations/{slug}")
def get_destination_detail(slug: str, db: Session = Depends(get_db)):
    dest = db.query(Destination).filter_by(slug=slug).first()
    if not dest:
        raise HTTPException(status_code=404, detail="Destination not found.")
    props = db.query(Property).filter(Property.city.ilike(dest.name), Property.verification_status == "approved").limit(8).all()
    pkgs = db.query(TravelPackage).filter(TravelPackage.destination_name.ilike(dest.name)).limit(6).all()
    acts = db.query(Activity).filter(Activity.city.ilike(dest.name)).limit(6).all()
    return {
        "destination": _serialize_destination(dest),
        "weather": get_weather_hint(dest.name),
        "properties": [_serialize_property_card(p) for p in props],
        "packages": [
            {
                "id": pk.id,
                "slug": pk.slug,
                "title": pk.title,
                "category": pk.category,
                "duration_days": pk.duration_days,
                "duration_nights": pk.duration_nights,
                "price_per_person_minor": pk.price_per_person_minor,
                "rating": pk.rating,
                "hero_image_url": pk.hero_image_url,
            }
            for pk in pkgs
        ],
        "activities": [
            {
                "id": a.id,
                "slug": a.slug,
                "title": a.title,
                "category": a.category,
                "duration_hours": a.duration_hours,
                "price_per_person_minor": a.price_per_person_minor,
                "rating": a.rating,
                "image_url": a.image_url,
            }
            for a in acts
        ],
    }


@router.get("/properties")
def search_properties(
    q: Optional[str] = None,
    city: Optional[str] = None,
    property_type: Optional[str] = None,
    min_price: Optional[int] = None,
    max_price: Optional[int] = None,
    min_star: Optional[int] = None,
    min_rating: Optional[float] = None,
    guests: Optional[int] = None,
    max_distance: Optional[float] = None,
    free_cancellation: Optional[bool] = None,
    breakfast_included: Optional[bool] = None,
    has_pool: Optional[bool] = None,
    private_pool: Optional[bool] = None,
    has_wifi: Optional[bool] = None,
    has_parking: Optional[bool] = None,
    pet_friendly: Optional[bool] = None,
    party_allowed: Optional[bool] = None,
    couple_friendly: Optional[bool] = None,
    mountain_view: Optional[bool] = None,
    beach_access: Optional[bool] = None,
    instant_booking: Optional[bool] = None,
    accessible: Optional[bool] = None,
    sort: str = "recommended",
    page: int = Query(1, ge=1),
    page_size: int = Query(12, ge=1, le=50),
    db: Session = Depends(get_db),
):
    query = db.query(Property).filter(Property.verification_status == "approved")

    if q:
        like = f"%{q.strip()}%"
        query = query.filter(or_(Property.name.ilike(like), Property.city.ilike(like), Property.country.ilike(like), Property.property_type.ilike(like)))
    if city:
        query = query.filter(Property.city.ilike(f"%{city.strip()}%"))
    if property_type and property_type != "all":
        types = [t.strip() for t in property_type.split(",") if t.strip()]
        query = query.filter(Property.property_type.in_(types))
    if min_price is not None:
        query = query.filter(Property.price_per_night_minor >= min_price)
    if max_price is not None:
        query = query.filter(Property.price_per_night_minor <= max_price)
    if min_star is not None:
        query = query.filter(Property.star_rating >= min_star)
    if min_rating is not None:
        query = query.filter(Property.guest_rating >= min_rating)
    if guests is not None:
        query = query.filter(Property.max_guests >= guests)
    if max_distance is not None:
        query = query.filter(Property.distance_km <= max_distance)

    bool_filters = {
        "free_cancellation": free_cancellation,
        "breakfast_included": breakfast_included,
        "has_pool": has_pool,
        "private_pool": private_pool,
        "has_wifi": has_wifi,
        "has_parking": has_parking,
        "pet_friendly": pet_friendly,
        "party_allowed": party_allowed,
        "couple_friendly": couple_friendly,
        "mountain_view": mountain_view,
        "beach_access": beach_access,
        "instant_booking": instant_booking,
        "accessible": accessible,
    }
    for col, val in bool_filters.items():
        if val is True:
            query = query.filter(getattr(Property, col) == True)  # noqa: E712

    if sort == "price_asc":
        query = query.order_by(asc(Property.price_per_night_minor))
    elif sort == "price_desc":
        query = query.order_by(desc(Property.price_per_night_minor))
    elif sort == "rating":
        query = query.order_by(desc(Property.guest_rating), desc(Property.review_count))
    elif sort == "popularity":
        query = query.order_by(desc(Property.review_count))
    else:
        query = query.order_by(desc(Property.is_featured), desc(Property.guest_rating))

    total = query.count()
    items = query.offset((page - 1) * page_size).limit(page_size).all()
    return {
        "items": [_serialize_property_card(p) for p in items],
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": max(1, (total + page_size - 1) // page_size),
    }


@router.get("/properties/{property_id}")
def get_property_detail(property_id: int, db: Session = Depends(get_db)):
    p = db.query(Property).filter_by(id=property_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Property not found.")
    data = _serialize_property_card(p)
    data.update({
        "description": p.description,
        "house_rules": p.house_rules,
        "music_restrictions": p.music_restrictions,
        "check_in_time": p.check_in_time,
        "check_out_time": p.check_out_time,
        "nearby_attractions": p.nearby_attractions_json or [],
        "rooms": [
            {
                "id": r.id,
                "name": r.name,
                "description": r.description,
                "max_occupancy": r.max_occupancy,
                "bed_type": r.bed_type,
                "area_sqft": r.area_sqft,
                "price_per_night_minor": r.price_per_night_minor,
                "total_units": r.total_units,
                "breakfast_included": r.breakfast_included,
            }
            for r in p.rooms
        ],
    })
    reviews = db.query(Review).filter(Review.status == "approved", or_(Review.item_id == p.id, Review.item_type == "platform")).limit(6).all()
    similar = db.query(Property).filter(Property.city == p.city, Property.id != p.id, Property.verification_status == "approved").limit(4).all()
    blocked = db.query(Availability).filter_by(property_id=p.id, is_blocked=True).all()
    return {
        "property": data,
        "blocked_dates": [b.blocked_date.isoformat() for b in blocked],
        "reviews": [
            {
                "id": rv.id,
                "author_name": rv.author_name,
                "author_city": rv.author_city,
                "rating": rv.rating,
                "comment": rv.comment,
                "verified_booking": rv.verified_booking,
                "is_sample_data": rv.is_sample_data,
            }
            for rv in reviews
        ],
        "similar": [_serialize_property_card(sp) for sp in similar],
    }


@router.get("/properties/{property_id}/availability")
def check_availability(
    property_id: int,
    check_in: date,
    check_out: date,
    guests: int = 2,
    db: Session = Depends(get_db),
):
    if check_out <= check_in:
        raise HTTPException(status_code=400, detail="Check-out date must be after check-in date.")
    p = db.query(Property).filter_by(id=property_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Property not found.")
    if guests > p.max_guests:
        return {"available": False, "reason": f"Maximum guest capacity is {p.max_guests}."}
    blocked = db.query(Availability).filter(
        Availability.property_id == p.id,
        Availability.is_blocked == True,  # noqa: E712
        Availability.blocked_date >= check_in,
        Availability.blocked_date < check_out,
    ).first()
    if blocked:
        return {"available": False, "reason": f"Selected dates include blocked date {blocked.blocked_date.isoformat()}."}
    active_holds = db.query(InventoryHold).filter(
        InventoryHold.resource_type == "property",
        InventoryHold.resource_id == p.id,
        InventoryHold.status == "active",
        InventoryHold.start_date < check_out,
        InventoryHold.end_date > check_in,
    ).count()
    nights = (check_out - check_in).days
    subtotal = nights * p.price_per_night_minor
    taxes = int(subtotal * 0.12)
    return {
        "available": True,
        "nights": nights,
        "unit_price_minor": p.price_per_night_minor,
        "subtotal_minor": subtotal,
        "taxes_minor": taxes,
        "total_minor": subtotal + taxes,
        "instant_booking": p.instant_booking,
        "active_holds": active_holds,
    }


@router.get("/packages")
def list_packages(
    q: Optional[str] = None,
    category: Optional[str] = None,
    international: Optional[bool] = None,
    max_budget: Optional[int] = None,
    last_minute: Optional[bool] = None,
    student: Optional[bool] = None,
    limit: int = Query(50, ge=1, le=100),
    db: Session = Depends(get_db),
):
    query = db.query(TravelPackage)
    if q:
        like = f"%{q.strip()}%"
        query = query.filter(or_(TravelPackage.title.ilike(like), TravelPackage.destination_name.ilike(like), TravelPackage.category.ilike(like)))
    if category and category != "all":
        query = query.filter(TravelPackage.category == category)
    if international is not None:
        query = query.filter(TravelPackage.is_international == international)
    if max_budget is not None:
        query = query.filter(TravelPackage.price_per_person_minor <= max_budget)
    if last_minute is True:
        query = query.filter(TravelPackage.is_last_minute == True)  # noqa: E712
    if student is True:
        query = query.filter(TravelPackage.is_student_friendly == True)  # noqa: E712
    rows = query.order_by(desc(TravelPackage.rating)).limit(limit).all()
    return {
        "items": [
            {
                "id": pk.id,
                "slug": pk.slug,
                "title": pk.title,
                "category": pk.category,
                "is_international": pk.is_international,
                "origin_city": pk.origin_city,
                "destination_name": pk.destination_name,
                "duration_days": pk.duration_days,
                "duration_nights": pk.duration_nights,
                "price_per_person_minor": pk.price_per_person_minor,
                "original_price_minor": pk.original_price_minor,
                "currency": pk.currency,
                "rating": pk.rating,
                "review_count": pk.review_count,
                "hero_image_url": pk.hero_image_url,
                "summary": pk.summary,
                "inclusions": pk.inclusions_json or [],
                "is_last_minute": pk.is_last_minute,
                "is_student_friendly": pk.is_student_friendly,
                "is_sample_data": pk.is_sample_data,
            }
            for pk in rows
        ],
        "total": len(rows),
    }


@router.get("/packages/{package_id}")
def get_package_detail(package_id: int, db: Session = Depends(get_db)):
    pk = db.query(TravelPackage).filter_by(id=package_id).first()
    if not pk:
        raise HTTPException(status_code=404, detail="Package not found.")
    dest = db.query(Destination).filter_by(id=pk.destination_id).first() if pk.destination_id else None
    return {
        "package": {
            "id": pk.id,
            "slug": pk.slug,
            "title": pk.title,
            "category": pk.category,
            "is_international": pk.is_international,
            "origin_city": pk.origin_city,
            "destination_name": pk.destination_name,
            "duration_days": pk.duration_days,
            "duration_nights": pk.duration_nights,
            "price_per_person_minor": pk.price_per_person_minor,
            "original_price_minor": pk.original_price_minor,
            "currency": pk.currency,
            "rating": pk.rating,
            "review_count": pk.review_count,
            "hero_image_url": pk.hero_image_url,
            "summary": pk.summary,
            "inclusions": pk.inclusions_json or [],
            "exclusions": pk.exclusions_json or [],
            "itinerary": pk.itinerary_json or [],
            "visa_note": pk.visa_note,
            "visa_source_url": dest.visa_source_url if dest else "",
            "visa_last_updated": dest.visa_last_updated if dest else "",
            "is_sample_data": pk.is_sample_data,
        }
    }


@router.get("/activities")
def list_activities(
    q: Optional[str] = None,
    category: Optional[str] = None,
    city: Optional[str] = None,
    db: Session = Depends(get_db),
):
    query = db.query(Activity)
    if q:
        like = f"%{q.strip()}%"
        query = query.filter(or_(Activity.title.ilike(like), Activity.city.ilike(like), Activity.category.ilike(like)))
    if category and category != "all":
        query = query.filter(Activity.category == category)
    if city:
        query = query.filter(Activity.city.ilike(f"%{city.strip()}%"))
    rows = query.order_by(desc(Activity.rating)).all()
    return {
        "items": [
            {
                "id": a.id,
                "slug": a.slug,
                "title": a.title,
                "category": a.category,
                "city": a.city,
                "country": a.country,
                "duration_hours": a.duration_hours,
                "price_per_person_minor": a.price_per_person_minor,
                "currency": a.currency,
                "rating": a.rating,
                "review_count": a.review_count,
                "image_url": a.image_url,
                "description": a.description,
                "highlights": a.highlights_json or [],
                "available_slots": a.available_slots_json or [],
                "instant_booking": a.instant_booking,
                "is_sample_data": a.is_sample_data,
            }
            for a in rows
        ],
        "total": len(rows),
    }


@router.get("/activities/{activity_id}")
def get_activity_detail(activity_id: int, db: Session = Depends(get_db)):
    a = db.query(Activity).filter_by(id=activity_id).first()
    if not a:
        raise HTTPException(status_code=404, detail="Experience not found.")
    return {
        "activity": {
            "id": a.id,
            "slug": a.slug,
            "title": a.title,
            "category": a.category,
            "city": a.city,
            "country": a.country,
            "duration_hours": a.duration_hours,
            "price_per_person_minor": a.price_per_person_minor,
            "currency": a.currency,
            "rating": a.rating,
            "review_count": a.review_count,
            "image_url": a.image_url,
            "description": a.description,
            "highlights": a.highlights_json or [],
            "available_slots": a.available_slots_json or [],
            "instant_booking": a.instant_booking,
            "is_sample_data": a.is_sample_data,
        }
    }


@router.get("/transportation")
def search_transportation(
    mode: str = Query("flight", pattern="^(flight|train|bus|cab)$"),
    origin: Optional[str] = None,
    destination: Optional[str] = None,
    travel_class: Optional[str] = None,
    max_price: Optional[int] = None,
    db: Session = Depends(get_db),
):
    query = db.query(Transportation).filter(Transportation.mode == mode)
    if origin:
        query = query.filter(Transportation.origin.ilike(f"%{origin.strip()}%"))
    if destination:
        query = query.filter(Transportation.destination.ilike(f"%{destination.strip()}%"))
    if travel_class and travel_class != "all":
        query = query.filter(Transportation.travel_class.ilike(f"%{travel_class.strip()}%"))
    if max_price is not None:
        query = query.filter(Transportation.price_minor <= max_price)
    rows = query.order_by(asc(Transportation.price_minor)).all()
    return {
        "items": [
            {
                "id": t.id,
                "mode": t.mode,
                "provider_name": t.provider_name,
                "code": t.code,
                "origin": t.origin,
                "destination": t.destination,
                "departure_time": t.departure_time,
                "arrival_time": t.arrival_time,
                "duration_text": t.duration_text,
                "travel_class": t.travel_class,
                "stops": t.stops,
                "price_minor": t.price_minor,
                "currency": t.currency,
                "seats_available": t.seats_available,
                "refundable": t.refundable,
                "amenities": t.amenities_json or [],
                "is_demo_inventory": t.is_demo_inventory,
            }
            for t in rows
        ],
        "total": len(rows),
        "demo_notice": "Demo inventory adapter — live airline/rail/bus APIs require authorized commercial credentials.",
    }


@router.get("/offers")
def list_offers(category: Optional[str] = None, db: Session = Depends(get_db)):
    oq = db.query(Offer).filter(Offer.active == True)  # noqa: E712
    if category and category != "all":
        oq = oq.filter(Offer.category == category)
    offers = oq.all()
    coupons = db.query(Coupon).filter(Coupon.active == True).all()  # noqa: E712
    return {
        "offers": [
            {
                "id": o.id,
                "title": o.title,
                "subtitle": o.subtitle,
                "category": o.category,
                "coupon_code": o.coupon_code,
                "badge_text": o.badge_text,
                "image_url": o.image_url,
                "valid_until": o.valid_until,
                "terms": o.terms,
                "is_demo": o.is_demo,
            }
            for o in offers
        ],
        "coupons": [
            {
                "id": c.id,
                "code": c.code,
                "title": c.title,
                "description": c.description,
                "discount_type": c.discount_type,
                "discount_value": c.discount_value,
                "max_discount_minor": c.max_discount_minor,
                "min_order_minor": c.min_order_minor,
                "category": c.category,
                "valid_until": c.valid_until,
                "terms": c.terms,
                "is_demo": c.is_demo,
            }
            for c in coupons
        ],
    }


@router.get("/reviews")
def list_reviews(db: Session = Depends(get_db)):
    rows = db.query(Review).filter_by(status="approved").order_by(desc(Review.created_at)).limit(12).all()
    return {
        "items": [
            {
                "id": r.id,
                "author_name": r.author_name,
                "author_city": r.author_city,
                "destination_name": r.destination_name,
                "rating": r.rating,
                "comment": r.comment,
                "verified_booking": r.verified_booking,
                "is_sample_data": r.is_sample_data,
            }
            for r in rows
        ]
    }


@router.get("/budget-suggestions")
def budget_suggestions(
    max_budget_minor: int = Query(2000000, ge=100000),
    travellers: int = Query(2, ge=1, le=20),
    db: Session = Depends(get_db),
):
    per_person_max = max_budget_minor // travellers
    dests = db.query(Destination).filter(Destination.starting_price_minor <= per_person_max * 1.15).order_by(desc(Destination.is_trending)).limit(8).all()
    pkgs = db.query(TravelPackage).filter(TravelPackage.price_per_person_minor <= per_person_max * 1.15).order_by(asc(TravelPackage.price_per_person_minor)).limit(6).all()
    return {
        "per_person_budget_minor": per_person_max,
        "destinations": [_serialize_destination(d) for d in dests],
        "packages": [
            {
                "id": pk.id,
                "title": pk.title,
                "destination_name": pk.destination_name,
                "duration_days": pk.duration_days,
                "price_per_person_minor": pk.price_per_person_minor,
                "hero_image_url": pk.hero_image_url,
                "is_international": pk.is_international,
            }
            for pk in pkgs
        ],
    }


class WishlistAddRequest(BaseModel):
    item_type: str
    item_id: int
    title: str
    image_url: str = ""
    price_minor: int = 0


@router.get("/wishlist")
def get_wishlist(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    items = db.query(Wishlist).filter_by(user_id=user.id).order_by(desc(Wishlist.created_at)).all()
    return {
        "items": [
            {
                "id": w.id,
                "item_type": w.item_type,
                "item_id": w.item_id,
                "title": w.title,
                "image_url": w.image_url,
                "price_minor": w.price_minor,
                "currency": w.currency,
            }
            for w in items
        ]
    }


@router.post("/wishlist/toggle")
def toggle_wishlist(body: WishlistAddRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    existing = db.query(Wishlist).filter_by(user_id=user.id, item_type=body.item_type, item_id=body.item_id).first()
    if existing:
        db.delete(existing)
        db.commit()
        return {"saved": False}
    db.add(
        Wishlist(
            user_id=user.id,
            item_type=body.item_type,
            item_id=body.item_id,
            title=body.title,
            image_url=body.image_url,
            price_minor=body.price_minor,
        )
    )
    db.commit()
    return {"saved": True}


class SupportRequest(BaseModel):
    name: str = "Guest"
    email: str
    subject: str
    message: str


@router.post("/support")
def submit_support_ticket(body: SupportRequest, db: Session = Depends(get_db)):
    ticket = SupportTicket(name=body.name, email=body.email, subject=body.subject, message=body.message, status="open")
    db.add(ticket)
    db.commit()
    return {"ok": True, "ticket_id": ticket.id, "message": "Support request received. Our team responds within 24 hours."}
