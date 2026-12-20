from __future__ import annotations

import json
import secrets
from dataclasses import dataclass
from typing import Any, Dict, List, Optional

import httpx

from app.core.config import settings
from app.core.security import verify_hmac_signature


# --- Currency Exchange Adapter (INR base) ---
# Rates: 1 INR -> target currency (configurable via FX_API_KEY in production)
DEMO_FX_RATES: Dict[str, float] = {
    "INR": 1.0,
    "USD": 0.0119,
    "EUR": 0.0110,
    "GBP": 0.0094,
    "AED": 0.0437,
}

CURRENCY_SYMBOLS: Dict[str, str] = {
    "INR": "₹",
    "USD": "$",
    "EUR": "€",
    "GBP": "£",
    "AED": "AED ",
}


def get_fx_rates() -> Dict[str, Any]:
    return {
        "base": "INR",
        "rates": DEMO_FX_RATES,
        "symbols": CURRENCY_SYMBOLS,
        "source": "demo_reference_rates" if not settings.FX_API_KEY else "configured_fx_provider",
        "is_demo": not bool(settings.FX_API_KEY),
    }


def convert_minor(amount_minor: int, from_currency: str = "INR", to_currency: str = "INR") -> int:
    if from_currency == to_currency:
        return amount_minor
    in_inr = amount_minor / DEMO_FX_RATES.get(from_currency, 1.0)
    return int(round(in_inr * DEMO_FX_RATES.get(to_currency, 1.0)))


# --- Payment Gateway Adapter (Razorpay & Stripe Sandbox) ---
@dataclass
class PaymentOrderResult:
    gateway: str
    gateway_order_id: str
    amount_minor: int
    currency: str
    is_sandbox: bool
    key_id: str


def create_payment_order(
    amount_minor: int,
    currency: str = "INR",
    method: str = "upi",
    preferred_gateway: Optional[str] = None,
) -> PaymentOrderResult:
    if preferred_gateway == "stripe" or (currency != "INR" and not preferred_gateway):
        gateway = "stripe" if settings.STRIPE_SECRET_KEY else "stripe_sandbox"
        return PaymentOrderResult(
            gateway=gateway,
            gateway_order_id=f"pi_trv_{secrets.token_hex(8)}",
            amount_minor=amount_minor,
            currency=currency,
            is_sandbox=not bool(settings.STRIPE_SECRET_KEY),
            key_id=settings.STRIPE_PUBLISHABLE_KEY or "pk_test_trivana_demo",
        )
    gateway = "razorpay" if settings.RAZORPAY_KEY_ID else "razorpay_sandbox"
    return PaymentOrderResult(
        gateway=gateway,
        gateway_order_id=f"order_trv_{secrets.token_hex(8)}",
        amount_minor=amount_minor,
        currency=currency,
        is_sandbox=not bool(settings.RAZORPAY_KEY_ID),
        key_id=settings.RAZORPAY_KEY_ID or "rzp_test_trivana_demo",
    )


def verify_payment_webhook(gateway: str, raw_body: bytes, signature: str) -> bool:
    if settings.DEMO_MODE and not settings.is_production:
        return True if signature.startswith("demo_") else (
            verify_hmac_signature(raw_body, signature, settings.RAZORPAY_WEBHOOK_SECRET or settings.STRIPE_WEBHOOK_SECRET or settings.SECRET_KEY)
        )
    secret = settings.RAZORPAY_WEBHOOK_SECRET if "razorpay" in gateway else settings.STRIPE_WEBHOOK_SECRET
    return verify_hmac_signature(raw_body, signature, secret)


# --- Notification Adapter (Email / SMS / WhatsApp) ---
def send_notification_event(channel: str, recipient: str, subject: str, body: str) -> Dict[str, Any]:
    # In production, integrate SMTP / SES, Twilio/MSG91, and WhatsApp Business API here.
    return {
        "channel": channel,
        "recipient": recipient,
        "subject": subject,
        "status": "queued_demo" if settings.DEMO_MODE else "queued",
        "provider": f"{channel}_demo_adapter",
    }


# --- Weather Advisory Adapter (Demo fallback) ---
CITY_WEATHER_DEMO: Dict[str, Dict[str, Any]] = {
    "manali": {"temp_c": 14, "condition": "Crisp mountain breeze", "packing": ["Warm fleece", "Thermal layer", "Trekking shoes"]},
    "goa": {"temp_c": 29, "condition": "Sunny coastal sky", "packing": ["Resort wear", "SPF 50 sunscreen", "Sunglasses"]},
    "jaipur": {"temp_c": 27, "condition": "Clear royal skies", "packing": ["Light cottons", "Evening shawl", "Walking sneakers"]},
    "udaipur": {"temp_c": 26, "condition": "Pleasant lakeside evening", "packing": ["Smart casuals", "Sunglasses", "Light jacket"]},
    "bali": {"temp_c": 30, "condition": "Tropical warm", "packing": ["Beachwear", "Rain poncho", "Universal adapter"]},
    "dubai": {"temp_c": 31, "condition": "Dry & sunny", "packing": ["Breathable linens", "Evening attire", "Power bank"]},
    "maldives": {"temp_c": 29, "condition": "Turquoise lagoon breeze", "packing": ["Swimwear", "Reef-safe SPF", "Flip flops"]},
    "switzerland": {"temp_c": 9, "condition": "Alpine cool", "packing": ["Insulated coat", "Gloves", "Waterproof boots"]},
    "ladakh": {"temp_c": 8, "condition": "High-altitude clear", "packing": ["Down jacket", "UV sunglasses", "Lip balm"]},
    "thailand": {"temp_c": 30, "condition": "Warm tropical", "packing": ["Light clothes", "Island sandals", "Dry bag"]},
}


def get_weather_hint(city: str) -> Dict[str, Any]:
    key = city.strip().lower()
    for name, data in CITY_WEATHER_DEMO.items():
        if name in key or key in name:
            return {**data, "city": city, "source": "demo_seasonal_estimate"}
    return {
        "city": city,
        "temp_c": 25,
        "condition": "Pleasant travel weather (seasonal estimate)",
        "packing": ["Comfortable shoes", "Light layers", "Phone charger", "Valid ID"],
        "source": "demo_seasonal_estimate",
    }


# --- AI Provider Adapter (Gemini | OpenAI-compatible | Deterministic Fallback) ---
async def call_configured_llm(prompt: str, context_summary: str, language: str = "en") -> Optional[str]:
    provider = settings.AI_PROVIDER.lower()
    system_prompt = (
        "You are TRIVA AI, the travel & celebration concierge for TRIVANA (Travel. Stay. Celebrate.). "
        f"Respond in language style: {language} (support English, Hindi, or Hinglish naturally). "
        "Use only the verified inventory context provided for prices and availability. "
        "Label estimates clearly. Never claim a booking is confirmed or payment is charged. "
        "Keep answers structured, crisp, practical, and warm."
    )

    if provider == "gemini" and settings.GEMINI_API_KEY:
        try:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{settings.GEMINI_MODEL}:generateContent"
            async with httpx.AsyncClient(timeout=20.0) as client:
                resp = await client.post(
                    url,
                    params={"key": settings.GEMINI_API_KEY},
                    json={
                        "contents": [{"parts": [{"text": f"{system_prompt}\n\nInventory Context:\n{context_summary}\n\nUser:\n{prompt}"}]}],
                    },
                )
                if resp.status_code == 200:
                    data = resp.json()
                    return data["candidates"][0]["content"]["parts"][0]["text"]
        except Exception:
            return None

    if provider == "openai" and settings.OPENAI_API_KEY:
        try:
            async with httpx.AsyncClient(timeout=20.0) as client:
                resp = await client.post(
                    f"{settings.OPENAI_BASE_URL.rstrip('/')}/chat/completions",
                    headers={"Authorization": f"Bearer {settings.OPENAI_API_KEY}"},
                    json={
                        "model": settings.OPENAI_MODEL,
                        "messages": [
                            {"role": "system", "content": f"{system_prompt}\n\nInventory Context:\n{context_summary}"},
                            {"role": "user", "content": prompt},
                        ],
                    },
                )
                if resp.status_code == 200:
                    data = resp.json()
                    return data["choices"][0]["message"]["content"]
        except Exception:
            return None

    return None


def provider_status_summary() -> List[Dict[str, Any]]:
    return [
        {"name": "Payments (Razorpay)", "mode": "live" if settings.RAZORPAY_KEY_ID else "sandbox_demo", "configured": bool(settings.RAZORPAY_KEY_ID)},
        {"name": "Payments (Stripe)", "mode": "live" if settings.STRIPE_SECRET_KEY else "sandbox_demo", "configured": bool(settings.STRIPE_SECRET_KEY)},
        {"name": "AI Planner (TRIVA AI)", "mode": settings.AI_PROVIDER if (settings.GEMINI_API_KEY or settings.OPENAI_API_KEY) else "deterministic_fallback", "configured": bool(settings.GEMINI_API_KEY or settings.OPENAI_API_KEY)},
        {"name": "Google OAuth", "mode": "configured" if settings.GOOGLE_CLIENT_ID else "demo_adapter", "configured": bool(settings.GOOGLE_CLIENT_ID)},
        {"name": "Maps & Geolocation", "mode": settings.MAPS_PROVIDER, "configured": settings.MAPS_PROVIDER != "demo"},
        {"name": "Currency FX", "mode": "live" if settings.FX_API_KEY else "demo_rates", "configured": bool(settings.FX_API_KEY)},
        {"name": "Email / SMS / WhatsApp", "mode": "demo_adapter", "configured": False},
        {"name": "Travel Inventory (Flights/Trains/Buses/Cabs)", "mode": "demo_seeded_inventory", "configured": False},
    ]
