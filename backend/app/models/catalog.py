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
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.session import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class Destination(Base):
    __tablename__ = "destinations"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    slug: Mapped[str] = mapped_column(String(120), unique=True, index=True, nullable=False)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    state_or_region: Mapped[str] = mapped_column(String(120), default="")
    country: Mapped[str] = mapped_column(String(100), default="India")
    is_international: Mapped[bool] = mapped_column(Boolean, default=False, index=True)
    is_trending: Mapped[bool] = mapped_column(Boolean, default=False, index=True)
    tagline: Mapped[str] = mapped_column(String(255), default="")
    description: Mapped[str] = mapped_column(Text, default="")
    hero_image_url: Mapped[str] = mapped_column(String(600), nullable=False)
    starting_price_minor: Mapped[int] = mapped_column(Integer, default=0)
    currency: Mapped[str] = mapped_column(String(8), default="INR")
    recommended_days: Mapped[int] = mapped_column(Integer, default=4)
    best_season: Mapped[str] = mapped_column(String(100), default="Oct – Mar")
    latitude: Mapped[float] = mapped_column(Float, default=0.0)
    longitude: Mapped[float] = mapped_column(Float, default=0.0)
    experiences_count: Mapped[int] = mapped_column(Integer, default=12)
    visa_info_note: Mapped[str] = mapped_column(Text, default="")
    visa_source_url: Mapped[str] = mapped_column(String(500), default="")
    visa_last_updated: Mapped[str] = mapped_column(String(40), default="")
    tags_json: Mapped[list] = mapped_column(JSON, default=list)


class Property(Base):
    __tablename__ = "properties"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    slug: Mapped[str] = mapped_column(String(160), unique=True, index=True, nullable=False)
    owner_partner_id: Mapped[Optional[int]] = mapped_column(ForeignKey("partners.id", ondelete="SET NULL"), nullable=True, index=True)
    destination_id: Mapped[Optional[int]] = mapped_column(ForeignKey("destinations.id", ondelete="SET NULL"), nullable=True, index=True)
    name: Mapped[str] = mapped_column(String(180), nullable=False)
    property_type: Mapped[str] = mapped_column(String(40), index=True, nullable=False)  # hotel, villa, resort, farmhouse, treehouse, cabin, pool_villa, beach_house, camping, apartment, hostel, heritage
    city: Mapped[str] = mapped_column(String(100), index=True, nullable=False)
    country: Mapped[str] = mapped_column(String(100), default="India")
    address: Mapped[str] = mapped_column(String(255), default="")
    description: Mapped[str] = mapped_column(Text, default="")
    star_rating: Mapped[int] = mapped_column(Integer, default=4)
    guest_rating: Mapped[float] = mapped_column(Float, default=4.5, index=True)
    review_count: Mapped[int] = mapped_column(Integer, default=24)
    price_per_night_minor: Mapped[int] = mapped_column(Integer, index=True, nullable=False)
    original_price_minor: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    security_deposit_minor: Mapped[int] = mapped_column(Integer, default=0)
    event_charge_minor: Mapped[int] = mapped_column(Integer, default=0)
    currency: Mapped[str] = mapped_column(String(8), default="INR")
    max_guests: Mapped[int] = mapped_column(Integer, default=4)
    bedrooms: Mapped[int] = mapped_column(Integer, default=1)
    bathrooms: Mapped[int] = mapped_column(Integer, default=1)
    distance_km: Mapped[float] = mapped_column(Float, default=2.5)
    latitude: Mapped[float] = mapped_column(Float, default=0.0)
    longitude: Mapped[float] = mapped_column(Float, default=0.0)
    check_in_time: Mapped[str] = mapped_column(String(20), default="14:00")
    check_out_time: Mapped[str] = mapped_column(String(20), default="11:00")
    cancellation_policy: Mapped[str] = mapped_column(String(255), default="Free cancellation up to 48 hours before check-in")
    house_rules: Mapped[str] = mapped_column(Text, default="Valid government ID required at check-in. Respect quiet hours where applicable.")
    music_restrictions: Mapped[str] = mapped_column(String(255), default="Outdoor music until 10:00 PM as per local norms; indoor permitted later where licensed.")
    free_cancellation: Mapped[bool] = mapped_column(Boolean, default=True)
    breakfast_included: Mapped[bool] = mapped_column(Boolean, default=False)
    has_pool: Mapped[bool] = mapped_column(Boolean, default=False)
    private_pool: Mapped[bool] = mapped_column(Boolean, default=False)
    has_wifi: Mapped[bool] = mapped_column(Boolean, default=True)
    has_parking: Mapped[bool] = mapped_column(Boolean, default=True)
    pet_friendly: Mapped[bool] = mapped_column(Boolean, default=False)
    party_allowed: Mapped[bool] = mapped_column(Boolean, default=False, index=True)
    couple_friendly: Mapped[bool] = mapped_column(Boolean, default=True)
    mountain_view: Mapped[bool] = mapped_column(Boolean, default=False)
    beach_access: Mapped[bool] = mapped_column(Boolean, default=False)
    instant_booking: Mapped[bool] = mapped_column(Boolean, default=True)
    accessible: Mapped[bool] = mapped_column(Boolean, default=False)
    verification_status: Mapped[str] = mapped_column(String(32), default="approved", index=True)  # pending | approved | rejected
    is_featured: Mapped[bool] = mapped_column(Boolean, default=False)
    is_sample_data: Mapped[bool] = mapped_column(Boolean, default=True)
    nearby_attractions_json: Mapped[list] = mapped_column(JSON, default=list)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)

    images: Mapped[list["PropertyImage"]] = relationship("PropertyImage", back_populates="property", cascade="all, delete-orphan", order_by="PropertyImage.sort_order")
    amenities: Mapped[list["PropertyAmenity"]] = relationship("PropertyAmenity", back_populates="property", cascade="all, delete-orphan")
    rooms: Mapped[list["Room"]] = relationship("Room", back_populates="property", cascade="all, delete-orphan")


class PropertyImage(Base):
    __tablename__ = "property_images"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    property_id: Mapped[int] = mapped_column(ForeignKey("properties.id", ondelete="CASCADE"), index=True, nullable=False)
    url: Mapped[str] = mapped_column(String(600), nullable=False)
    caption: Mapped[str] = mapped_column(String(180), default="")
    sort_order: Mapped[int] = mapped_column(Integer, default=0)

    property: Mapped["Property"] = relationship("Property", back_populates="images")


class PropertyAmenity(Base):
    __tablename__ = "property_amenities"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    property_id: Mapped[int] = mapped_column(ForeignKey("properties.id", ondelete="CASCADE"), index=True, nullable=False)
    name: Mapped[str] = mapped_column(String(80), nullable=False)
    category: Mapped[str] = mapped_column(String(40), default="general")

    property: Mapped["Property"] = relationship("Property", back_populates="amenities")


class Room(Base):
    __tablename__ = "rooms"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    property_id: Mapped[int] = mapped_column(ForeignKey("properties.id", ondelete="CASCADE"), index=True, nullable=False)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    description: Mapped[str] = mapped_column(Text, default="")
    max_occupancy: Mapped[int] = mapped_column(Integer, default=2)
    bed_type: Mapped[str] = mapped_column(String(60), default="King Bed")
    area_sqft: Mapped[int] = mapped_column(Integer, default=350)
    price_per_night_minor: Mapped[int] = mapped_column(Integer, nullable=False)
    total_units: Mapped[int] = mapped_column(Integer, default=5)
    breakfast_included: Mapped[bool] = mapped_column(Boolean, default=False)

    property: Mapped["Property"] = relationship("Property", back_populates="rooms")


class RoomInventory(Base):
    __tablename__ = "room_inventory"
    __table_args__ = (UniqueConstraint("room_id", "inventory_date", name="uq_room_inventory_date"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    room_id: Mapped[int] = mapped_column(ForeignKey("rooms.id", ondelete="CASCADE"), index=True, nullable=False)
    inventory_date: Mapped[date] = mapped_column(Date, index=True, nullable=False)
    available_units: Mapped[int] = mapped_column(Integer, default=5)
    price_override_minor: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)


class Availability(Base):
    __tablename__ = "availability"
    __table_args__ = (UniqueConstraint("property_id", "blocked_date", name="uq_property_blocked_date"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    property_id: Mapped[int] = mapped_column(ForeignKey("properties.id", ondelete="CASCADE"), index=True, nullable=False)
    blocked_date: Mapped[date] = mapped_column(Date, index=True, nullable=False)
    is_blocked: Mapped[bool] = mapped_column(Boolean, default=False)
    reason: Mapped[str] = mapped_column(String(120), default="")


class PricingRule(Base):
    __tablename__ = "pricing_rules"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    property_id: Mapped[int] = mapped_column(ForeignKey("properties.id", ondelete="CASCADE"), index=True, nullable=False)
    rule_name: Mapped[str] = mapped_column(String(120), nullable=False)
    multiplier: Mapped[float] = mapped_column(Float, default=1.0)
    start_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    end_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    weekend_only: Mapped[bool] = mapped_column(Boolean, default=False)
    active: Mapped[bool] = mapped_column(Boolean, default=True)


class TravelPackage(Base):
    __tablename__ = "travel_packages"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    slug: Mapped[str] = mapped_column(String(160), unique=True, index=True, nullable=False)
    destination_id: Mapped[Optional[int]] = mapped_column(ForeignKey("destinations.id", ondelete="SET NULL"), nullable=True, index=True)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    category: Mapped[str] = mapped_column(String(40), index=True, default="friends")  # solo, couple, family, friends, honeymoon, adventure, luxury, backpacking, student, corporate, road_trip
    is_international: Mapped[bool] = mapped_column(Boolean, default=False, index=True)
    origin_city: Mapped[str] = mapped_column(String(100), default="Delhi")
    destination_name: Mapped[str] = mapped_column(String(120), nullable=False)
    duration_days: Mapped[int] = mapped_column(Integer, default=4)
    duration_nights: Mapped[int] = mapped_column(Integer, default=3)
    price_per_person_minor: Mapped[int] = mapped_column(Integer, index=True, nullable=False)
    original_price_minor: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    currency: Mapped[str] = mapped_column(String(8), default="INR")
    rating: Mapped[float] = mapped_column(Float, default=4.7)
    review_count: Mapped[int] = mapped_column(Integer, default=38)
    hero_image_url: Mapped[str] = mapped_column(String(600), nullable=False)
    summary: Mapped[str] = mapped_column(Text, default="")
    inclusions_json: Mapped[list] = mapped_column(JSON, default=list)
    exclusions_json: Mapped[list] = mapped_column(JSON, default=list)
    itinerary_json: Mapped[list] = mapped_column(JSON, default=list)
    visa_note: Mapped[str] = mapped_column(Text, default="")
    is_last_minute: Mapped[bool] = mapped_column(Boolean, default=False)
    is_student_friendly: Mapped[bool] = mapped_column(Boolean, default=False)
    is_sample_data: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)

    services: Mapped[list["PackageService"]] = relationship("PackageService", back_populates="package", cascade="all, delete-orphan")


class PackageService(Base):
    __tablename__ = "package_services"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    package_id: Mapped[int] = mapped_column(ForeignKey("travel_packages.id", ondelete="CASCADE"), index=True, nullable=False)
    service_type: Mapped[str] = mapped_column(String(40), nullable=False)  # transport, stay, transfer, sightseeing, food, activity, party, insurance, guide
    title: Mapped[str] = mapped_column(String(160), nullable=False)
    price_minor: Mapped[int] = mapped_column(Integer, default=0)
    is_optional: Mapped[bool] = mapped_column(Boolean, default=False)

    package: Mapped["TravelPackage"] = relationship("TravelPackage", back_populates="services")


class Itinerary(Base):
    __tablename__ = "itineraries"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    user_id: Mapped[Optional[int]] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=True)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    origin: Mapped[str] = mapped_column(String(100), default="")
    destination: Mapped[str] = mapped_column(String(120), nullable=False)
    is_international: Mapped[bool] = mapped_column(Boolean, default=False)
    start_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    end_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    travellers_count: Mapped[int] = mapped_column(Integer, default=2)
    budget_total_minor: Mapped[int] = mapped_column(Integer, default=0)
    currency: Mapped[str] = mapped_column(String(8), default="INR")
    category: Mapped[str] = mapped_column(String(40), default="friends")
    generated_by: Mapped[str] = mapped_column(String(40), default="triva-fallback")
    summary: Mapped[str] = mapped_column(Text, default="")
    breakdown_json: Mapped[dict] = mapped_column(JSON, default=dict)
    share_code: Mapped[str] = mapped_column(String(32), unique=True, index=True, nullable=False)
    is_saved: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)

    days: Mapped[list["ItineraryDay"]] = relationship("ItineraryDay", back_populates="itinerary", cascade="all, delete-orphan", order_by="ItineraryDay.day_number")


class ItineraryDay(Base):
    __tablename__ = "itinerary_days"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    itinerary_id: Mapped[int] = mapped_column(ForeignKey("itineraries.id", ondelete="CASCADE"), index=True, nullable=False)
    day_number: Mapped[int] = mapped_column(Integer, nullable=False)
    title: Mapped[str] = mapped_column(String(180), nullable=False)
    description: Mapped[str] = mapped_column(Text, default="")
    activities_json: Mapped[list] = mapped_column(JSON, default=list)
    meals_json: Mapped[list] = mapped_column(JSON, default=list)
    stay_suggestion: Mapped[str] = mapped_column(String(200), default="")
    estimated_cost_minor: Mapped[int] = mapped_column(Integer, default=0)

    itinerary: Mapped["Itinerary"] = relationship("Itinerary", back_populates="days")


class Activity(Base):
    __tablename__ = "activities"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    slug: Mapped[str] = mapped_column(String(160), unique=True, index=True, nullable=False)
    title: Mapped[str] = mapped_column(String(180), nullable=False)
    category: Mapped[str] = mapped_column(String(60), index=True, nullable=False)  # scuba, paragliding, rafting, trekking, desert_safari, hot_air_balloon, yacht, cruise_dinner, camping, private_cinema, live_music, food_tour, reel_creator
    city: Mapped[str] = mapped_column(String(100), index=True, nullable=False)
    country: Mapped[str] = mapped_column(String(100), default="India")
    duration_hours: Mapped[float] = mapped_column(Float, default=3.0)
    price_per_person_minor: Mapped[int] = mapped_column(Integer, nullable=False)
    currency: Mapped[str] = mapped_column(String(8), default="INR")
    rating: Mapped[float] = mapped_column(Float, default=4.7)
    review_count: Mapped[int] = mapped_column(Integer, default=42)
    image_url: Mapped[str] = mapped_column(String(600), nullable=False)
    description: Mapped[str] = mapped_column(Text, default="")
    highlights_json: Mapped[list] = mapped_column(JSON, default=list)
    available_slots_json: Mapped[list] = mapped_column(JSON, default=list)
    instant_booking: Mapped[bool] = mapped_column(Boolean, default=True)
    is_sample_data: Mapped[bool] = mapped_column(Boolean, default=True)


class Transportation(Base):
    __tablename__ = "transportation"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    mode: Mapped[str] = mapped_column(String(20), index=True, nullable=False)  # flight, train, bus, cab
    provider_name: Mapped[str] = mapped_column(String(100), nullable=False)
    code: Mapped[str] = mapped_column(String(40), nullable=False)
    origin: Mapped[str] = mapped_column(String(80), index=True, nullable=False)
    destination: Mapped[str] = mapped_column(String(80), index=True, nullable=False)
    departure_time: Mapped[str] = mapped_column(String(20), nullable=False)
    arrival_time: Mapped[str] = mapped_column(String(20), nullable=False)
    duration_text: Mapped[str] = mapped_column(String(40), nullable=False)
    travel_class: Mapped[str] = mapped_column(String(40), default="Economy")
    stops: Mapped[int] = mapped_column(Integer, default=0)
    price_minor: Mapped[int] = mapped_column(Integer, index=True, nullable=False)
    currency: Mapped[str] = mapped_column(String(8), default="INR")
    seats_available: Mapped[int] = mapped_column(Integer, default=24)
    refundable: Mapped[bool] = mapped_column(Boolean, default=True)
    amenities_json: Mapped[list] = mapped_column(JSON, default=list)
    is_demo_inventory: Mapped[bool] = mapped_column(Boolean, default=True)
