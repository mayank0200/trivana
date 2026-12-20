from __future__ import annotations

import secrets
from datetime import datetime, timedelta, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_optional_user, record_audit
from app.core.config import settings
from app.core.security import create_access_token, decode_access_token, hash_password, verify_password
from app.db.session import get_db
from app.models import LoyaltyTransaction, Notification, Partner, User, UserPreference, UserSession, VendorProfile

router = APIRouter(prefix="/auth", tags=["Authentication"])


class RegisterRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: str = Field(..., min_length=5, max_length=255)
    password: str = Field(..., min_length=6, max_length=128)
    phone: Optional[str] = None
    city: str = "Jaipur"
    role: str = "customer"  # customer | partner | vendor (admin blocked on self-register)
    business_name: Optional[str] = None
    vendor_category: Optional[str] = None


class LoginRequest(BaseModel):
    email: str
    password: str


class OtpVerifyRequest(BaseModel):
    phone: str
    otp: str = "123456"
    full_name: Optional[str] = None


class GoogleMockRequest(BaseModel):
    email: str = "google.traveler@trivana.demo"
    full_name: str = "Maya Kapoor"


class ForgotPasswordRequest(BaseModel):
    email: str


class ProfileUpdateRequest(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    city: Optional[str] = None
    bio: Optional[str] = None
    travel_buddy_opt_in: Optional[bool] = None
    currency: Optional[str] = None
    language: Optional[str] = None


def _serialize_user(user: User) -> dict:
    return {
        "id": user.id,
        "email": user.email,
        "phone": user.phone,
        "full_name": user.full_name,
        "role": user.role,
        "city": user.city,
        "bio": user.bio,
        "avatar_url": user.avatar_url,
        "is_verified": user.is_verified,
        "is_demo_account": user.is_demo_account,
        "student_verified": user.student_verified,
        "travel_buddy_opt_in": user.travel_buddy_opt_in,
        "loyalty_points": user.loyalty_points,
        "referral_code": user.referral_code,
        "preferences": {
            "currency": user.preferences.currency if user.preferences else "INR",
            "language": user.preferences.language if user.preferences else "en",
            "interests": user.preferences.interests_json if user.preferences else [],
        },
    }


def _issue_session(response: Response, request: Request, db: Session, user: User) -> str:
    token = create_access_token(str(user.id), user.role)
    payload = decode_access_token(token) or {}
    expires_at = datetime.now(timezone.utc) + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    db.add(
        UserSession(
            user_id=user.id,
            token_jti=payload.get("jti", secrets.token_hex(12)),
            user_agent=request.headers.get("user-agent", "")[:250],
            ip_address=request.client.host if request.client else "",
            expires_at=expires_at,
        )
    )
    db.commit()
    response.set_cookie(
        key=settings.COOKIE_NAME,
        value=token,
        httponly=True,
        secure=settings.COOKIE_SECURE,
        samesite=settings.COOKIE_SAMESITE,
        max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        path="/",
    )
    return token


@router.post("/register", status_code=status.HTTP_201_CREATED)
def register(body: RegisterRequest, request: Request, response: Response, db: Session = Depends(get_db)):
    email = body.email.strip().lower()
    if "@" not in email or "." not in email.split("@")[-1]:
        raise HTTPException(status_code=400, detail="Please enter a valid email address.")
    if db.query(User).filter_by(email=email).first():
        raise HTTPException(status_code=409, detail="An account with this email already exists.")

    safe_role = body.role if body.role in ("customer", "partner", "vendor") else "customer"
    user = User(
        email=email,
        phone=body.phone,
        full_name=body.full_name.strip(),
        password_hash=hash_password(body.password),
        role=safe_role,
        city=body.city,
        is_verified=True if settings.DEMO_MODE else False,
        loyalty_points=500,
        referral_code=f"TRV{secrets.token_hex(3).upper()}",
    )
    db.add(user)
    db.flush()
    db.add(UserPreference(user_id=user.id, currency="INR", language="en"))
    db.add(LoyaltyTransaction(user_id=user.id, points=500, tx_type="bonus", description="Welcome TRIVANA signup bonus"))
    db.add(Notification(user_id=user.id, title="Welcome to TRIVANA!", message="Travel. Stay. Celebrate. Your account is ready.", category="system"))

    if safe_role == "partner":
        db.add(Partner(user_id=user.id, business_name=body.business_name or f"{user.full_name} Stays", city=user.city, verification_status="pending"))
    elif safe_role == "vendor":
        db.add(
            VendorProfile(
                user_id=user.id,
                business_name=body.business_name or f"{user.full_name} Events",
                category=body.vendor_category or "event_planner",
                city=user.city,
                verification_status="pending",
            )
        )

    record_audit(db, user.id, "user.register", "user", str(user.id), {"role": safe_role})
    token = _issue_session(response, request, db, user)
    return {"user": _serialize_user(user), "access_token": token, "demo_mode": settings.DEMO_MODE}


@router.post("/login")
def login(body: LoginRequest, request: Request, response: Response, db: Session = Depends(get_db)):
    email = body.email.strip().lower()
    user = db.query(User).filter_by(email=email).first()
    if not user or not verify_password(body.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password.")
    if not user.is_active:
        raise HTTPException(status_code=403, detail="Account is suspended. Contact TRIVANA support.")
    if user.is_demo_account and settings.is_production:
        raise HTTPException(status_code=403, detail="Demo accounts are disabled in production.")

    record_audit(db, user.id, "user.login", "user", str(user.id))
    token = _issue_session(response, request, db, user)
    return {"user": _serialize_user(user), "access_token": token, "demo_mode": settings.DEMO_MODE}


@router.post("/otp/verify")
def otp_verify(body: OtpVerifyRequest, request: Request, response: Response, db: Session = Depends(get_db)):
    if not settings.DEMO_MODE:
        raise HTTPException(status_code=501, detail="Live SMS OTP provider not configured yet.")
    if body.otp != "123456":
        raise HTTPException(status_code=400, detail="In Demo Mode, use OTP 123456.")
    phone = body.phone.strip()
    user = db.query(User).filter_by(phone=phone).first()
    if not user:
        clean_digits = "".join(c for c in phone if c.isdigit()) or secrets.token_hex(3)
        user = User(
            email=f"otp.{clean_digits}@trivana.demo",
            phone=phone,
            full_name=body.full_name or f"Traveller {clean_digits[-4:]}",
            password_hash=hash_password(secrets.token_urlsafe(16)),
            role="customer",
            is_verified=True,
            is_demo_account=True,
            referral_code=f"TRV{secrets.token_hex(3).upper()}",
        )
        db.add(user)
        db.flush()
        db.add(UserPreference(user_id=user.id, currency="INR", language="en"))
    token = _issue_session(response, request, db, user)
    return {"user": _serialize_user(user), "access_token": token, "demo_mode": True}


@router.post("/google/demo")
def google_demo_login(body: GoogleMockRequest, request: Request, response: Response, db: Session = Depends(get_db)):
    if not settings.DEMO_MODE and not settings.GOOGLE_CLIENT_ID:
        raise HTTPException(status_code=501, detail="Google OAuth credentials not configured.")
    email = body.email.strip().lower()
    user = db.query(User).filter_by(email=email).first()
    if not user:
        user = User(
            email=email,
            full_name=body.full_name,
            password_hash=hash_password(secrets.token_urlsafe(16)),
            role="customer",
            is_verified=True,
            is_demo_account=True,
            loyalty_points=500,
            referral_code=f"TRV{secrets.token_hex(3).upper()}",
        )
        db.add(user)
        db.flush()
        db.add(UserPreference(user_id=user.id, currency="INR", language="en"))
    token = _issue_session(response, request, db, user)
    return {"user": _serialize_user(user), "access_token": token, "demo_mode": True, "provider": "google_demo_adapter"}


@router.post("/logout")
def logout(request: Request, response: Response, db: Session = Depends(get_db)):
    token = request.cookies.get(settings.COOKIE_NAME)
    if not token:
        auth = request.headers.get("Authorization", "")
        if auth.lower().startswith("bearer "):
            token = auth[7:].strip()
    if token:
        payload = decode_access_token(token)
        if payload and payload.get("jti"):
            sess = db.query(UserSession).filter_by(token_jti=payload["jti"]).first()
            if sess:
                sess.revoked = True
                db.commit()
    response.delete_cookie(settings.COOKIE_NAME, path="/")
    return {"ok": True}


@router.get("/me")
def me(user: Optional[User] = Depends(get_optional_user)):
    if not user:
        return {"authenticated": False, "user": None, "demo_mode": settings.DEMO_MODE}
    return {"authenticated": True, "user": _serialize_user(user), "demo_mode": settings.DEMO_MODE}


@router.patch("/profile")
def update_profile(body: ProfileUpdateRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if body.full_name is not None:
        user.full_name = body.full_name.strip()
    if body.phone is not None:
        user.phone = body.phone.strip()
    if body.city is not None:
        user.city = body.city.strip()
    if body.bio is not None:
        user.bio = body.bio.strip()
    if body.travel_buddy_opt_in is not None:
        user.travel_buddy_opt_in = body.travel_buddy_opt_in
    if user.preferences:
        if body.currency in ("INR", "USD", "EUR", "GBP", "AED"):
            user.preferences.currency = body.currency
        if body.language in ("en", "hi", "hinglish"):
            user.preferences.language = body.language
    db.commit()
    db.refresh(user)
    return {"user": _serialize_user(user)}


@router.post("/forgot-password")
def forgot_password(body: ForgotPasswordRequest):
    return {
        "ok": True,
        "message": "If an account exists for that email, a password reset link has been queued (demo notification adapter).",
        "demo_mode": settings.DEMO_MODE,
    }
