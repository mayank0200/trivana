from __future__ import annotations

from datetime import date, datetime, timezone
from typing import Optional

from sqlalchemy import (
    Boolean,
    Date,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    JSON,
    String,
    Text,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.session import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class EventVenue(Base):
    __tablename__ = "event_venues"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    property_id: Mapped[Optional[int]] = mapped_column(ForeignKey("properties.id", ondelete="SET NULL"), nullable=True)
    owner_partner_id: Mapped[Optional[int]] = mapped_column(ForeignKey("partners.id", ondelete="SET NULL"), nullable=True)
    name: Mapped[str] = mapped_column(String(180), nullable=False)
    venue_type: Mapped[str] = mapped_column(String(40), index=True, nullable=False)  # villa, farmhouse, resort, hotel, rooftop, banquet, beach, lawn, camping
    city: Mapped[str] = mapped_column(String(100), index=True, nullable=False)
    address: Mapped[str] = mapped_column(String(255), default="")
    capacity: Mapped[int] = mapped_column(Integer, default=40)
    indoor_outdoor: Mapped[str] = mapped_column(String(30), default="both")
    overnight_stay_available: Mapped[bool] = mapped_column(Boolean, default=True)
    base_price_minor: Mapped[int] = mapped_column(Integer, nullable=False)
    security_deposit_minor: Mapped[int] = mapped_column(Integer, default=500000)
    currency: Mapped[str] = mapped_column(String(8), default="INR")
    rating: Mapped[float] = mapped_column(Float, default=4.7)
    review_count: Mapped[int] = mapped_column(Integer, default=18)
    noise_limit_note: Mapped[str] = mapped_column(String(255), default="Outdoor speakers until 10:00 PM; indoor lounge music until 1:00 AM")
    available_today: Mapped[bool] = mapped_column(Boolean, default=True, index=True)
    setup_time_hours: Mapped[int] = mapped_column(Integer, default=2)
    available_slots_json: Mapped[list] = mapped_column(JSON, default=list)
    distance_km: Mapped[float] = mapped_column(Float, default=4.2)
    instant_booking: Mapped[bool] = mapped_column(Boolean, default=True)
    image_url: Mapped[str] = mapped_column(String(600), nullable=False)
    gallery_json: Mapped[list] = mapped_column(JSON, default=list)
    description: Mapped[str] = mapped_column(Text, default="")
    is_sample_data: Mapped[bool] = mapped_column(Boolean, default=True)


class EventService(Base):
    __tablename__ = "event_services"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    vendor_id: Mapped[Optional[int]] = mapped_column(ForeignKey("vendor_profiles.id", ondelete="SET NULL"), nullable=True, index=True)
    code: Mapped[str] = mapped_column(String(60), unique=True, index=True, nullable=False)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    category: Mapped[str] = mapped_column(String(40), index=True, nullable=False)  # dj, music, catering, decoration, photographer, videographer, cake, singer, host, security, cleaning, bonfire, bbq, transport, pool, event_manager
    description: Mapped[str] = mapped_column(Text, default="")
    price_minor: Mapped[int] = mapped_column(Integer, nullable=False)
    pricing_unit: Mapped[str] = mapped_column(String(30), default="flat")  # flat | per_person
    currency: Mapped[str] = mapped_column(String(8), default="INR")
    available_same_day: Mapped[bool] = mapped_column(Boolean, default=True)
    icon_name: Mapped[str] = mapped_column(String(40), default="sparkles")
    active: Mapped[bool] = mapped_column(Boolean, default=True)


class PartyPackage(Base):
    __tablename__ = "party_packages"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    title: Mapped[str] = mapped_column(String(180), nullable=False)
    occasion: Mapped[str] = mapped_column(String(60), index=True, nullable=False)
    city: Mapped[str] = mapped_column(String(100), index=True, nullable=False)
    theme: Mapped[str] = mapped_column(String(60), default="Luxury")
    guest_capacity: Mapped[int] = mapped_column(Integer, default=25)
    duration_hours: Mapped[int] = mapped_column(Integer, default=6)
    price_minor: Mapped[int] = mapped_column(Integer, nullable=False)
    currency: Mapped[str] = mapped_column(String(8), default="INR")
    available_today: Mapped[bool] = mapped_column(Boolean, default=True)
    setup_time_hours: Mapped[int] = mapped_column(Integer, default=2)
    includes_stay: Mapped[bool] = mapped_column(Boolean, default=False)
    included_services_json: Mapped[list] = mapped_column(JSON, default=list)
    image_url: Mapped[str] = mapped_column(String(600), nullable=False)
    description: Mapped[str] = mapped_column(Text, default="")
    is_sample_data: Mapped[bool] = mapped_column(Boolean, default=True)


class PartyCustomization(Base):
    __tablename__ = "party_customizations"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    user_id: Mapped[Optional[int]] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True)
    venue_id: Mapped[Optional[int]] = mapped_column(ForeignKey("event_venues.id", ondelete="SET NULL"), nullable=True)
    occasion: Mapped[str] = mapped_column(String(80), nullable=False)
    city: Mapped[str] = mapped_column(String(100), nullable=False)
    event_date: Mapped[date] = mapped_column(Date, nullable=False)
    start_time: Mapped[str] = mapped_column(String(20), default="18:00")
    end_time: Mapped[str] = mapped_column(String(20), default="23:30")
    guest_count: Mapped[int] = mapped_column(Integer, default=20)
    budget_minor: Mapped[int] = mapped_column(Integer, default=5000000)
    indoor_outdoor: Mapped[str] = mapped_column(String(30), default="both")
    overnight_stay: Mapped[bool] = mapped_column(Boolean, default=False)
    venue_type: Mapped[str] = mapped_column(String(40), default="villa")
    selected_service_codes_json: Mapped[list] = mapped_column(JSON, default=list)
    theme: Mapped[str] = mapped_column(String(60), default="Luxury")
    food_menu_json: Mapped[dict] = mapped_column(JSON, default=dict)
    pricing_breakdown_json: Mapped[dict] = mapped_column(JSON, default=dict)
    status: Mapped[str] = mapped_column(String(32), default="draft")
    special_notes: Mapped[str] = mapped_column(Text, default="")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class Quotation(Base):
    __tablename__ = "quotations"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    vendor_id: Mapped[Optional[int]] = mapped_column(ForeignKey("vendor_profiles.id", ondelete="SET NULL"), nullable=True, index=True)
    user_id: Mapped[Optional[int]] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True)
    party_customization_id: Mapped[Optional[int]] = mapped_column(ForeignKey("party_customizations.id", ondelete="SET NULL"), nullable=True)
    title: Mapped[str] = mapped_column(String(180), nullable=False)
    quoted_amount_minor: Mapped[int] = mapped_column(Integer, nullable=False)
    currency: Mapped[str] = mapped_column(String(8), default="INR")
    notes: Mapped[str] = mapped_column(Text, default="")
    status: Mapped[str] = mapped_column(String(32), default="pending", index=True)  # pending | accepted | rejected | expired
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
