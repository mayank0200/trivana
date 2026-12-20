from __future__ import annotations

import re
import secrets
from datetime import date
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import desc
from sqlalchemy.orm import Session

from app.api.deps import get_optional_user
from app.db.session import get_db
from app.models import (
    Activity,
    AIConversation,
    AIMessage,
    Destination,
    EventVenue,
    Itinerary,
    ItineraryDay,
    Property,
    Transportation,
    User,
)
from app.providers.adapters import call_configured_llm, get_weather_hint

router = APIRouter(prefix="/ai", tags=["TRIVA AI & Trip Planner"])


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=2, max_length=2000)
    session_key: str = "default-session"
    language: str = "en"  # en | hi | hinglish


def _parse_intent(message: str) -> dict:
    low = message.lower()
    # Extract days
    days = 4
    m_days = re.search(r"(\d+)\s*-?\s*(?:day|days|din|d)\b", low)
    if m_days:
        days = max(1, min(14, int(m_days.group(1))))
    # Extract travellers
    travellers = 2
    m_ppl = re.search(r"(\d+)\s*(?:friend|friends|people|person|pax|guest|guests|dost|log|adults?)\b", low)
    if m_ppl:
        travellers = max(1, min(30, int(m_ppl.group(1))))
    # Extract budget in INR
    budget_inr = 60000
    m_budget = re.search(r"(?:under|budget|₹|rs\.?|inr)\s*([\d,]+)\s*(k)?", low)
    if m_budget:
        raw = int(m_budget.group(1).replace(",", ""))
        if m_budget.group(2) == "k" or raw < 500:
            raw *= 1000
        budget_inr = max(5000, raw)
    is_party = any(w in low for w in ["party", "birthday", "bachelor", "pool party", "celebration", "anniversary", "tonight", "dj"])
    return {"days": days, "travellers": travellers, "budget_minor": budget_inr * 100, "is_party": is_party}


def _match_destination(message: str, db: Session) -> Optional[Destination]:
    low = message.lower()
    dests = db.query(Destination).all()
    for d in dests:
        if d.name.lower() in low or d.slug in low:
            return d
    if "beach" in low and "international" in low:
        return db.query(Destination).filter_by(slug="thailand").first()
    if "honeymoon" in low:
        return db.query(Destination).filter_by(slug="bali").first()
    return db.query(Destination).filter_by(slug="manali").first()


def _build_structured_plan(message: str, db: Session, language: str = "en") -> dict:
    intent = _parse_intent(message)
    dest = _match_destination(message, db)
    dest_name = dest.name if dest else "Manali"
    days = 1 if ("tonight" in message.lower() and intent["is_party"]) else intent["days"]
    travellers = intent["travellers"]
    budget_minor = intent["budget_minor"]

    # Real inventory lookups
    props = (
        db.query(Property)
        .filter(Property.city.ilike(dest_name), Property.verification_status == "approved")
        .order_by(Property.price_per_night_minor.asc())
        .limit(3)
        .all()
    )
    if intent["is_party"]:
        party_props = [p for p in props if p.party_allowed]
        if party_props:
            props = party_props
    acts = db.query(Activity).filter(Activity.city.ilike(dest_name)).limit(4).all()
    venues = db.query(EventVenue).filter(EventVenue.city.ilike(dest_name)).limit(2).all() if intent["is_party"] else []
    transport = db.query(Transportation).filter(Transportation.destination.ilike(dest_name)).limit(2).all()
    weather = get_weather_hint(dest_name)

    stay_pick = props[0] if props else None
    nights = max(1, days - 1) if days > 1 else 1
    stay_est = (stay_pick.price_per_night_minor * nights) if stay_pick else int(budget_minor * 0.42)
    transport_est = (transport[0].price_minor * travellers) if transport else int(budget_minor * 0.22)
    food_est = 90000 * travellers * days
    activities_est = sum(a.price_per_person_minor for a in acts[:2]) * travellers if acts else 150000 * travellers
    party_est = venues[0].base_price_minor if (intent["is_party"] and venues) else (1499900 if intent["is_party"] else 0)
    total_est = stay_est + transport_est + food_est + activities_est + party_est

    day_plan = []
    for d in range(1, days + 1):
        if intent["is_party"] and days == 1:
            day_plan.append({
                "day": 1,
                "title": f"Tonight's Celebration in {dest_name}",
                "activities": ["Venue check-in & decor setup (2 hrs before)", "Welcome mocktails & starters", "DJ / acoustic music session", "Cake cutting & candid photos"],
                "estimated_cost_minor": total_est,
            })
        elif d == 1:
            day_plan.append({
                "day": 1,
                "title": f"Arrival in {dest_name} & Stay Check-in",
                "activities": [f"Arrive & transfer to {stay_pick.name if stay_pick else 'curated stay'}", "Sunset cafe hop & welcome dinner"],
                "estimated_cost_minor": total_est // max(1, days),
            })
        elif d == days:
            day_plan.append({
                "day": d,
                "title": f"Slow Morning & Departure from {dest_name}",
                "activities": ["Breakfast & local souvenir walk", "Check-out & return transfer"],
                "estimated_cost_minor": total_est // max(1, days),
            })
        else:
            act_title = acts[(d - 2) % len(acts)].title if acts else f"Curated {dest_name} sightseeing"
            extra = " + Private villa bonfire party!" if (intent["is_party"] and d == 2) else " & local food trail"
            day_plan.append({
                "day": d,
                "title": f"Explore {dest_name} — Highlights & Vibes",
                "activities": [act_title, f"Scenic sunset viewpoint{extra}"],
                "estimated_cost_minor": total_est // max(1, days),
            })

    return {
        "destination": dest_name,
        "destination_slug": dest.slug if dest else "manali",
        "is_international": bool(dest.is_international) if dest else False,
        "days": days,
        "travellers": travellers,
        "is_party": intent["is_party"],
        "target_budget_minor": budget_minor,
        "estimated_total_minor": total_est,
        "estimated_per_person_minor": total_est // max(1, travellers),
        "within_budget": total_est <= int(budget_minor * 1.15),
        "breakdown": {
            "stay_minor": stay_est,
            "transport_minor": transport_est,
            "food_minor": food_est,
            "activities_minor": activities_est,
            "party_minor": party_est,
        },
        "recommended_properties": [
            {
                "id": p.id,
                "name": p.name,
                "property_type": p.property_type,
                "city": p.city,
                "price_per_night_minor": p.price_per_night_minor,
                "party_allowed": p.party_allowed,
                "rating": p.guest_rating,
                "image_url": p.images[0].url if p.images else "",
            }
            for p in props
        ],
        "recommended_venues": [
            {
                "id": v.id,
                "name": v.name,
                "venue_type": v.venue_type,
                "base_price_minor": v.base_price_minor,
                "capacity": v.capacity,
                "available_today": v.available_today,
            }
            for v in venues
        ],
        "recommended_activities": [
            {"id": a.id, "title": a.title, "price_per_person_minor": a.price_per_person_minor, "duration_hours": a.duration_hours}
            for a in acts[:3]
        ],
        "recommended_transport": [
            {"id": t.id, "mode": t.mode, "provider_name": t.provider_name, "price_minor": t.price_minor, "duration_text": t.duration_text}
            for t in transport
        ],
        "itinerary_days": day_plan,
        "weather": weather,
        "visa_info": {
            "note": dest.visa_info_note if dest and dest.is_international else "Domestic travel — carry valid government-issued photo ID.",
            "source_url": dest.visa_source_url if dest else "",
            "last_updated": dest.visa_last_updated if dest else "",
        },
        "disclaimer": "Prices and availability above are pulled from TRIVANA demo inventory and labeled as estimates. Final confirmation occurs only after checkout.",
    }


def _fallback_narrative(plan: dict, language: str = "en") -> str:
    pp = plan["estimated_per_person_minor"] // 100
    total = plan["estimated_total_minor"] // 100
    dest = plan["destination"]
    days = plan["days"]
    ppl = plan["travellers"]
    if language == "hi":
        return (
            f"मैंने {dest} के लिए {days}-दिन का {ppl} लोगों के लिए पर्सनलाइज़्ड प्लान तैयार किया है।\n"
            f"अनुमानित कुल खर्च: ₹{total:,} (लगभग ₹{pp:,} प्रति व्यक्ति)।\n"
            f"यह अनुमान TRIVANA डेमो इन्वेंटरी पर आधारित है — नीचे से कस्टमाइज़ करें या उपलब्धता जांचें।"
        )
    if language == "hinglish":
        return (
            f"Sorted! Maine {dest} ke liye ek mast {days}-day plan ready kar diya hai for {ppl} people.\n"
            f"Estimated total budget: ₹{total:,} (approx ₹{pp:,} per person).\n"
            f"Saari stays aur party options TRIVANA demo inventory se match kiye hain — neeche customize ya check availability par click karo!"
        )
    mode_txt = "celebration & stay plan" if plan["is_party"] else "trip itinerary"
    return (
        f"Here is your personalized {days}-day {dest} {mode_txt} for {ppl} {'traveller' if ppl == 1 else 'travellers'}.\n"
        f"Estimated total: ₹{total:,} (approx ₹{pp:,} per person) based on TRIVANA demo inventory.\n"
        "You can customize any stay, add party services, or proceed to check availability when ready."
    )


@router.post("/chat")
async def ai_chat(
    body: ChatRequest,
    user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    conv = db.query(AIConversation).filter_by(session_key=body.session_key).first()
    if not conv:
        conv = AIConversation(
            user_id=user.id if user else None,
            session_key=body.session_key,
            title=body.message[:70],
            language=body.language,
        )
        db.add(conv)
        db.flush()

    db.add(AIMessage(conversation_id=conv.id, role="user", content=body.message))
    plan = _build_structured_plan(body.message, db, body.language)

    context_summary = f"Destination={plan['destination']}, Days={plan['days']}, People={plan['travellers']}, EstTotalINR={plan['estimated_total_minor'] // 100}, TopStay={plan['recommended_properties'][0]['name'] if plan['recommended_properties'] else 'N/A'}"
    llm_reply = await call_configured_llm(body.message, context_summary, body.language)
    provider_used = "configured_llm" if llm_reply else "triva_deterministic_fallback"
    reply_text = llm_reply or _fallback_narrative(plan, body.language)

    db.add(
        AIMessage(
            conversation_id=conv.id,
            role="assistant",
            content=reply_text,
            structured_plan_json=plan,
            provider=provider_used,
        )
    )
    db.commit()
    return {
        "conversation_id": conv.id,
        "session_key": conv.session_key,
        "provider": provider_used,
        "reply": reply_text,
        "plan": plan,
    }


@router.get("/history")
def get_ai_history(session_key: str = "default-session", db: Session = Depends(get_db)):
    conv = db.query(AIConversation).filter_by(session_key=session_key).first()
    if not conv:
        return {"messages": []}
    msgs = db.query(AIMessage).filter_by(conversation_id=conv.id).order_by(AIMessage.created_at.asc()).all()
    return {
        "conversation_id": conv.id,
        "messages": [
            {
                "id": m.id,
                "role": m.role,
                "content": m.content,
                "plan": m.structured_plan_json,
                "provider": m.provider,
                "created_at": m.created_at.isoformat(),
            }
            for m in msgs
        ],
    }


class TripBuildRequest(BaseModel):
    origin: str = "Delhi"
    destination: str
    is_international: bool = False
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    travellers_count: int = Field(2, ge=1, le=30)
    budget_total_minor: int = 4000000
    category: str = "friends"
    accommodation_pref: str = "villa"
    transport_pref: str = "flight"
    food_pref: str = "any"
    interests: List[str] = []
    include_party: bool = False
    save: bool = True


@router.post("/trip-planner/generate")
def generate_trip_itinerary(
    body: TripBuildRequest,
    user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    days = 4
    if body.start_date and body.end_date and body.end_date >= body.start_date:
        days = max(1, min(14, (body.end_date - body.start_date).days + 1))
    prompt = f"Plan a {days}-day {body.destination} trip for {body.travellers_count} people under ₹{body.budget_total_minor // 100}{' with a private party' if body.include_party else ''}"
    plan = _build_structured_plan(prompt, db, "en")

    itinerary_id = None
    share_code = secrets.token_hex(4).upper()
    if body.save:
        it = Itinerary(
            user_id=user.id if user else None,
            title=f"{body.destination} {body.category.title()} Trip ({days}D)",
            origin=body.origin,
            destination=body.destination,
            is_international=body.is_international or plan["is_international"],
            start_date=body.start_date,
            end_date=body.end_date,
            travellers_count=body.travellers_count,
            budget_total_minor=body.budget_total_minor,
            category=body.category,
            generated_by="triva-planner",
            summary=f"Generated {days}-day trip from {body.origin} to {body.destination} for {body.travellers_count} travellers.",
            breakdown_json=plan["breakdown"],
            share_code=share_code,
        )
        db.add(it)
        db.flush()
        for dp in plan["itinerary_days"]:
            db.add(
                ItineraryDay(
                    itinerary_id=it.id,
                    day_number=dp["day"],
                    title=dp["title"],
                    activities_json=dp["activities"],
                    meals_json=["Breakfast", "Local Lunch", "Dinner"],
                    stay_suggestion=plan["recommended_properties"][0]["name"] if plan["recommended_properties"] else f"{body.accommodation_pref.title()} in {body.destination}",
                    estimated_cost_minor=dp["estimated_cost_minor"],
                )
            )
        db.commit()
        itinerary_id = it.id

    return {"itinerary_id": itinerary_id, "share_code": share_code, "plan": plan}
