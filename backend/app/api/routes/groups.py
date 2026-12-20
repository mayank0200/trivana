from __future__ import annotations

import secrets
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import desc
from sqlalchemy.orm import Session

from app.api.deps import get_optional_user
from app.db.session import get_db
from app.models import Expense, Group, GroupMember, GroupMessage, GroupPoll, GroupVote, User

router = APIRouter(prefix="/groups", tags=["Group Travel & Split Expenses"])


def _serialize_group_detail(g: Group, db: Session) -> dict:
    members = db.query(GroupMember).filter_by(group_id=g.id).all()
    messages = db.query(GroupMessage).filter_by(group_id=g.id).order_by(GroupMessage.created_at.asc()).all()
    polls = db.query(GroupPoll).filter_by(group_id=g.id).all()
    expenses = db.query(Expense).filter_by(group_id=g.id).order_by(desc(Expense.created_at)).all()

    total_paid = sum(m.paid_share_minor for m in members)
    total_due = sum(m.due_share_minor for m in members) or g.target_budget_minor
    progress = min(100, int(round((total_paid / max(1, total_due)) * 100)))

    poll_data = []
    for p in polls:
        votes = db.query(GroupVote).filter_by(poll_id=p.id).all()
        tally = {opt: 0 for opt in (p.options_json or [])}
        for v in votes:
            tally[v.option_text] = tally.get(v.option_text, 0) + 1
        poll_data.append({
            "id": p.id,
            "category": p.category,
            "question": p.question,
            "options": p.options_json or [],
            "tally": tally,
            "total_votes": len(votes),
        })

    return {
        "id": g.id,
        "title": g.title,
        "group_type": g.group_type,
        "destination": g.destination,
        "travel_dates_text": g.travel_dates_text,
        "target_budget_minor": g.target_budget_minor,
        "currency": g.currency,
        "max_members": g.max_members,
        "invite_code": g.invite_code,
        "is_public": g.is_public,
        "is_verified_group": g.is_verified_group,
        "cover_image_url": g.cover_image_url,
        "description": g.description,
        "shared_itinerary": g.shared_itinerary_json or [],
        "total_paid_minor": total_paid,
        "total_due_minor": total_due,
        "payment_progress_pct": progress,
        "per_person_minor": g.target_budget_minor // max(1, len(members) or 1),
        "members": [
            {
                "id": m.id,
                "member_name": m.member_name,
                "member_email": m.member_email,
                "role": m.role,
                "paid_share_minor": m.paid_share_minor,
                "due_share_minor": m.due_share_minor,
                "status": "paid" if m.paid_share_minor >= m.due_share_minor and m.due_share_minor > 0 else "pending",
            }
            for m in members
        ],
        "messages": [
            {
                "id": ms.id,
                "sender_name": ms.sender_name,
                "message": ms.message,
                "created_at": ms.created_at.isoformat(),
            }
            for ms in messages
        ],
        "polls": poll_data,
        "expenses": [
            {
                "id": ex.id,
                "title": ex.title,
                "paid_by_name": ex.paid_by_name,
                "amount_minor": ex.amount_minor,
                "split_mode": ex.split_mode,
                "splits": ex.splits_json or {},
            }
            for ex in expenses
        ],
    }


@router.get("")
def list_groups(db: Session = Depends(get_db)):
    rows = db.query(Group).filter_by(is_public=True).order_by(desc(Group.created_at)).all()
    items = []
    for g in rows:
        m_count = db.query(GroupMember).filter_by(group_id=g.id).count()
        items.append({
            "id": g.id,
            "title": g.title,
            "group_type": g.group_type,
            "destination": g.destination,
            "travel_dates_text": g.travel_dates_text,
            "target_budget_minor": g.target_budget_minor,
            "max_members": g.max_members,
            "member_count": m_count,
            "invite_code": g.invite_code,
            "is_verified_group": g.is_verified_group,
            "cover_image_url": g.cover_image_url,
            "description": g.description,
        })
    return {"items": items}


class CreateGroupRequest(BaseModel):
    title: str = Field(..., min_length=3, max_length=180)
    group_type: str = "trip"
    destination: str
    travel_dates_text: str = "Flexible Dates"
    target_budget_minor: int = 6000000
    max_members: int = 8
    organizer_name: str = "Group Organizer"
    organizer_email: str = "organizer@trivana.demo"
    description: str = ""


@router.post("")
def create_group(
    body: CreateGroupRequest,
    user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    code = f"TRV{secrets.token_hex(3).upper()}"
    g = Group(
        creator_user_id=user.id if user else None,
        title=body.title,
        group_type=body.group_type,
        destination=body.destination,
        travel_dates_text=body.travel_dates_text,
        target_budget_minor=body.target_budget_minor,
        max_members=body.max_members,
        invite_code=code,
        is_public=True,
        description=body.description or f"Shared {body.group_type} plan for {body.destination}.",
        cover_image_url="https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1200&q=80",
    )
    db.add(g)
    db.flush()
    db.add(
        GroupMember(
            group_id=g.id,
            user_id=user.id if user else None,
            member_name=user.full_name if user else body.organizer_name,
            member_email=user.email if user else body.organizer_email,
            role="organizer",
            due_share_minor=body.target_budget_minor,
        )
    )
    db.add(GroupPoll(group_id=g.id, category="activity", question=f"Must-do experience in {body.destination}?", options_json=["Private villa bonfire", "Guided sightseeing", "Sunset cruise / adventure"]))
    db.commit()
    return _serialize_group_detail(g, db)


@router.get("/{group_id}")
def get_group(group_id: int, db: Session = Depends(get_db)):
    g = db.query(Group).filter_by(id=group_id).first()
    if not g:
        raise HTTPException(status_code=404, detail="Group not found.")
    return _serialize_group_detail(g, db)


class JoinGroupRequest(BaseModel):
    member_name: str
    member_email: str


@router.post("/{group_id}/join")
def join_group(group_id: int, body: JoinGroupRequest, db: Session = Depends(get_db)):
    g = db.query(Group).filter_by(id=group_id).first()
    if not g:
        raise HTTPException(status_code=404, detail="Group not found.")
    existing = db.query(GroupMember).filter_by(group_id=g.id, member_email=body.member_email.lower()).first()
    if not existing:
        count = db.query(GroupMember).filter_by(group_id=g.id).count()
        if count >= g.max_members:
            raise HTTPException(status_code=400, detail="This group is already full.")
        db.add(GroupMember(group_id=g.id, member_name=body.member_name, member_email=body.member_email.lower(), role="member"))
        db.flush()
        # Recompute equal due shares
        members = db.query(GroupMember).filter_by(group_id=g.id).all()
        per = g.target_budget_minor // max(1, len(members))
        for m in members:
            m.due_share_minor = per
        db.commit()
    return _serialize_group_detail(g, db)


class GroupMessageRequest(BaseModel):
    sender_name: str
    message: str = Field(..., min_length=1, max_length=1000)


@router.post("/{group_id}/messages")
def post_group_message(group_id: int, body: GroupMessageRequest, db: Session = Depends(get_db)):
    g = db.query(Group).filter_by(id=group_id).first()
    if not g:
        raise HTTPException(status_code=404, detail="Group not found.")
    db.add(GroupMessage(group_id=g.id, sender_name=body.sender_name, message=body.message.strip()))
    db.commit()
    return _serialize_group_detail(g, db)


class VoteRequest(BaseModel):
    voter_name: str
    option_text: str


@router.post("/{group_id}/polls/{poll_id}/vote")
def vote_poll(group_id: int, poll_id: int, body: VoteRequest, db: Session = Depends(get_db)):
    poll = db.query(GroupPoll).filter_by(id=poll_id, group_id=group_id).first()
    if not poll:
        raise HTTPException(status_code=404, detail="Poll not found.")
    existing = db.query(GroupVote).filter_by(poll_id=poll.id, voter_name=body.voter_name).first()
    if existing:
        existing.option_text = body.option_text
    else:
        db.add(GroupVote(poll_id=poll.id, voter_name=body.voter_name, option_text=body.option_text))
    db.commit()
    g = db.query(Group).filter_by(id=group_id).first()
    return _serialize_group_detail(g, db)


class ExpenseRequest(BaseModel):
    title: str
    paid_by_name: str
    amount_minor: int = Field(..., gt=0)
    split_mode: str = "equal"
    splits: dict = {}


@router.post("/{group_id}/expenses")
def add_expense(group_id: int, body: ExpenseRequest, db: Session = Depends(get_db)):
    g = db.query(Group).filter_by(id=group_id).first()
    if not g:
        raise HTTPException(status_code=404, detail="Group not found.")
    members = db.query(GroupMember).filter_by(group_id=g.id).all()
    splits_data = body.splits
    if body.split_mode == "equal":
        splits_data = {"per_person_minor": body.amount_minor // max(1, len(members))}
    db.add(Expense(group_id=g.id, title=body.title, paid_by_name=body.paid_by_name, amount_minor=body.amount_minor, split_mode=body.split_mode, splits_json=splits_data))
    db.commit()
    return _serialize_group_detail(g, db)


@router.post("/{group_id}/members/{member_id}/mark-paid")
def mark_member_paid(group_id: int, member_id: int, db: Session = Depends(get_db)):
    m = db.query(GroupMember).filter_by(id=member_id, group_id=group_id).first()
    if not m:
        raise HTTPException(status_code=404, detail="Member not found.")
    m.paid_share_minor = m.due_share_minor
    db.commit()
    g = db.query(Group).filter_by(id=group_id).first()
    return _serialize_group_detail(g, db)


@router.get("/directory/buddies")
def list_travel_buddies(db: Session = Depends(get_db)):
    users = db.query(User).filter_by(travel_buddy_opt_in=True, is_active=True).limit(20).all()
    return {
        "items": [
            {
                "id": u.id,
                "full_name": u.full_name,
                "city": u.city,
                "bio": u.bio,
                "is_verified": u.is_verified,
                "interests": u.preferences.interests_json if u.preferences else ["travel"],
                "is_sample_profile": u.is_demo_account,
            }
            for u in users
        ]
    }
