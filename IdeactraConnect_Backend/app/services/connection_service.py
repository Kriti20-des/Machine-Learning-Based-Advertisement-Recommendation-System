from sqlalchemy.orm import Session
from sqlalchemy import or_
from fastapi import HTTPException, status
from typing import List

from app.models.user import User
from app.models.connection import ConnectionRequest

def send_connection_request(sender_id: int, receiver_id: int, db: Session) -> ConnectionRequest:
    if sender_id == receiver_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot send a connection request to yourself"
        )

    # Check if receiver exists :
    # 1. ourself
    # 2. whom we already followed
    # 3. whos requests are pending
    # 4. the person had already send the request to us

    receiver = db.query(User).filter(User.id == receiver_id).first()
    if not receiver:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Target user not found"
        )

    # Check if blocked
    from app.services import block_service
    if block_service.is_blocked(sender_id, receiver_id, db):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot send connection requests to this user"
        )

    # Check for existing request in either direction
    existing = db.query(ConnectionRequest).filter(
        or_(
            (ConnectionRequest.requester_id == sender_id) & (ConnectionRequest.addressee_id == receiver_id),
            (ConnectionRequest.requester_id == receiver_id) & (ConnectionRequest.addressee_id == sender_id)
        )
    ).first()

    if existing:
        if existing.status == "accepted":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="You are already connected to this user"
            )
        elif existing.status == "pending":
            if existing.requester_id == sender_id:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Connection request already sent and pending"
                )
            else:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="This user has already sent you a connection request"
                )
        elif existing.status == "rejected":
            # If there's a rejected request, we delete it and start a new request
            db.delete(existing)
            db.commit()

    # Create new connection request
    new_request = ConnectionRequest(
        requester_id=sender_id,
        addressee_id=receiver_id,
        status="pending"
    )
    db.add(new_request)
    db.commit()
    db.refresh(new_request)

    return new_request

def get_pending_requests(user_id: int, db: Session) -> List[ConnectionRequest]:
    return db.query(ConnectionRequest).filter(
        ConnectionRequest.addressee_id == user_id,
        ConnectionRequest.status == "pending"
    ).all()

def accept_connection_request(request_id: int, user_id: int, db: Session) -> ConnectionRequest:
    req = db.query(ConnectionRequest).filter(ConnectionRequest.id == request_id).first()
    if not req:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Connection request not found"
        )

    if req.addressee_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to accept this connection request"
        )

    if req.status == "accepted":
        return req

    req.status = "accepted"
    db.commit()
    db.refresh(req)
    return req

def reject_connection_request(request_id: int, user_id: int, db: Session) -> ConnectionRequest:
    req = db.query(ConnectionRequest).filter(ConnectionRequest.id == request_id).first()
    if not req:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Connection request not found"
        )

    if req.addressee_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to reject this connection request"
        )

    # Let's mark it as rejected as requested
    req.status = "rejected"
    db.commit()
    db.refresh(req)
    return req

def get_connections(user_id: int, db: Session) -> List[User]:
    requests = db.query(ConnectionRequest).filter(
        (ConnectionRequest.status == "accepted") &
        ((ConnectionRequest.requester_id == user_id) | (ConnectionRequest.addressee_id == user_id))
    ).all()

    connected_users = []
    for req in requests:
        if req.requester_id == user_id:
            connected_users.append(req.addressee)
        else:
            connected_users.append(req.requester)

    return connected_users

def get_connection_status(current_user_id: int, target_user_id: int, db: Session) -> str:
    if current_user_id == target_user_id:
        return "self"

    req = db.query(ConnectionRequest).filter(
        or_(
            (ConnectionRequest.requester_id == current_user_id) & (ConnectionRequest.addressee_id == target_user_id),
            (ConnectionRequest.requester_id == target_user_id) & (ConnectionRequest.addressee_id == current_user_id)
        )
    ).first()

    if not req or req.status == "rejected":
        return "not_connected"
    if req.status == "accepted":
        return "connected"
    if req.status == "pending":
        if req.requester_id == current_user_id:
            return "pending_sent"
        else:
            return "pending_received"

    return "not_connected"

def get_connection_status_info(current_user_id: int, target_user_id: int, db: Session) -> dict:
    if current_user_id == target_user_id:
        return {"status": "self", "request_id": None}

    req = db.query(ConnectionRequest).filter(
        or_(
            (ConnectionRequest.requester_id == current_user_id) & (ConnectionRequest.addressee_id == target_user_id),
            (ConnectionRequest.requester_id == target_user_id) & (ConnectionRequest.addressee_id == current_user_id)
        )
    ).first()

    if not req or req.status == "rejected":
        return {"status": "not_connected", "request_id": None}
    if req.status == "accepted":
        return {"status": "connected", "request_id": req.id}
    if req.status == "pending":
        if req.requester_id == current_user_id:
            return {"status": "pending_sent", "request_id": req.id}
        else:
            return {"status": "pending_received", "request_id": req.id}

    return {"status": "not_connected", "request_id": None}


def remove_connection(user1_id: int, user2_id: int, db: Session) -> dict:
    req = db.query(ConnectionRequest).filter(
        or_(
            (ConnectionRequest.requester_id == user1_id) & (ConnectionRequest.addressee_id == user2_id),
            (ConnectionRequest.requester_id == user2_id) & (ConnectionRequest.addressee_id == user1_id)
        )
    ).first()

    if not req:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Connection or request not found"
        )

    db.delete(req)
    db.commit()
    return {"message": "Connection or request removed successfully"}


def get_recommendations(user_id: int, db: Session, limit: int = 10) -> list:
    from app.models.follow import Follow
    from app.models.profile_details import Skill, Education, WorkExperience
    from datetime import datetime

    # 1. Get current user
    current_user = db.query(User).filter(User.id == user_id).first()
    if not current_user:
        return []

    # 2. Get list of user IDs that the current user is already following
    following_ids = [f.following_id for f in db.query(Follow).filter(Follow.follower_id == user_id).all()]

    # 3. Get list of connection request related user IDs (both accepted and pending)
    connection_reqs = db.query(ConnectionRequest).filter(
        (ConnectionRequest.requester_id == user_id) | (ConnectionRequest.addressee_id == user_id)
    ).all()

    excluded_user_ids = set([user_id])
    excluded_user_ids.update(following_ids)
    for req in connection_reqs:
        if req.status in ["accepted", "pending"]:
            excluded_user_ids.add(req.requester_id)
            excluded_user_ids.add(req.addressee_id)

    # Exclude blocked / blocking users
    from app.models.user_block import UserBlock
    blocked_by_me = db.query(UserBlock.blocked_id).filter(UserBlock.blocker_id == user_id).all()
    blocking_me = db.query(UserBlock.blocker_id).filter(UserBlock.blocked_id == user_id).all()
    blocked_ids = [b[0] for b in blocked_by_me] + [b[0] for b in blocking_me]
    excluded_user_ids.update(blocked_ids)

    # 4. Get active connections of current user (for mutual connection calculation)
    current_connections = get_connections(user_id, db)
    current_conn_ids = {u.id for u in current_connections}

    # 5. Fetch current user's profile details for matching
    # Skills
    current_skills = {s.name.lower().strip() for s in current_user.skills if s.name}
    # Education
    current_schools = {e.school_or_college.lower().strip() for e in current_user.education if e.school_or_college}
    current_universities = {e.university.lower().strip() for e in current_user.education if e.university}
    # Experience
    current_companies = {exp.company.lower().strip() for exp in current_user.experience if exp.company}
    if current_user.company:
        current_companies.add(current_user.company.lower().strip())

    # 6. Query potential candidates (excluding user_id, following, connected/pending)
    candidates = db.query(User).filter(~User.id.in_(excluded_user_ids)).all()

    recommendations = []
    for cand in candidates:
        score = 0
        reasons = []

        # -- A. Mutual Connections (Weight: 10 pts per connection) --
        cand_connections = get_connections(cand.id, db)
        cand_conn_ids = {u.id for u in cand_connections}
        mutual_ids = current_conn_ids.intersection(cand_conn_ids)
        mutual_count = len(mutual_ids)
        if mutual_count > 0:
            score += mutual_count * 10
            reasons.append(f"{mutual_count} mutual connection{'s' if mutual_count > 1 else ''}")

        # -- B. Same School/College/University (Weight: 8 pts) --
        cand_schools = {e.school_or_college.lower().strip() for e in cand.education if e.school_or_college}
        cand_universities = {e.university.lower().strip() for e in cand.education if e.university}

        shared_schools = current_schools.intersection(cand_schools)
        shared_univs = current_universities.intersection(cand_universities)
        if shared_schools or shared_univs:
            score += 8
            school_name = list(shared_schools or shared_univs)[0].title()
            reasons.append(f"Both attended {school_name}")

        # -- C. Common Skills (Weight: 5 pts per skill) --
        cand_skills = {s.name.lower().strip() for s in cand.skills if s.name}
        shared_skills = current_skills.intersection(cand_skills)
        shared_skills_count = len(shared_skills)
        if shared_skills_count > 0:
            score += shared_skills_count * 5
            skills_list = ", ".join(list(shared_skills)[:2]).title()
            if shared_skills_count > 2:
                reasons.append(f"Both know {skills_list}, and {shared_skills_count - 2} more")
            else:
                reasons.append(f"Both know {skills_list}")

        # -- D. Location Match (Weight: 4 pts) --
        if current_user.location and cand.location:
            if current_user.location.lower().strip() == cand.location.lower().strip():
                score += 4
                reasons.append(f"Both live in {cand.location.title()}")

        # -- E. Company Match (Weight: 3 pts) --
        cand_companies = {exp.company.lower().strip() for exp in cand.experience if exp.company}
        if cand.company:
            cand_companies.add(cand.company.lower().strip())
        shared_companies = current_companies.intersection(cand_companies)
        if shared_companies:
            score += 3
            comp_name = list(shared_companies)[0].title()
            reasons.append(f"Both worked at {comp_name}")

        # Create user dict representation
        recs_dict = {
            "id": cand.id,
            "full_name": cand.full_name,
            "username": cand.username,
            "profile_picture": cand.profile_picture,
            "headline": cand.headline,
            "mutual_connections_count": mutual_count,
            "score": score,
            "reason": reasons[0] if reasons else "Recommended for you"
        }
        recommendations.append(recs_dict)

    # Sort recommendations by score desc, then last_active desc
    def get_sort_key(item):
        cand_user = db.query(User).filter(User.id == item["id"]).first()
        active_time = cand_user.last_active if cand_user and cand_user.last_active else datetime.min
        return (item["score"], active_time)

    recommendations.sort(key=get_sort_key, reverse=True)

    return recommendations[:limit]
