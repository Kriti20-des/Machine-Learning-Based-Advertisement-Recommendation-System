from sqlalchemy.orm import Session
from sqlalchemy import or_, and_
from typing import List, Optional, Tuple

from app.models.user import User
from app.models.profile_details import Skill

def search_users(
    db: Session,
    q: Optional[str] = None,
    name: Optional[str] = None,
    username: Optional[str] = None,
    skills: Optional[str] = None,
    company: Optional[str] = None,
    location: Optional[str] = None,
    page: int = 1,
    size: int = 10,
    current_user_id: Optional[int] = None
) -> Tuple[List[dict], int]:
    query = db.query(User)
    
    if current_user_id:
        from app.models.user_block import UserBlock
        blocked_subquery = db.query(UserBlock.blocked_id).filter(UserBlock.blocker_id == current_user_id)
        blocking_subquery = db.query(UserBlock.blocker_id).filter(UserBlock.blocked_id == current_user_id)
        query = query.filter(~User.id.in_(blocked_subquery)).filter(~User.id.in_(blocking_subquery))
        
    filters = []

    # 1. Broad search query (searches across name, username, company, location)
    if q:
        q_clean = f"%{q.strip()}%"
        filters.append(or_(
            User.full_name.ilike(q_clean),
            User.username.ilike(q_clean),
            User.company.ilike(q_clean),
            User.location.ilike(q_clean)
        ))

    # 2. Specific field filters
    if name:
        filters.append(User.full_name.ilike(f"%{name.strip()}%"))
    if username:
        filters.append(User.username.ilike(f"%{username.strip()}%"))
    if company:
        filters.append(User.company.ilike(f"%{company.strip()}%"))
    if location:
        filters.append(User.location.ilike(f"%{location.strip()}%"))

    # 3. Skills filter (needs a join on the Skill table)
    if skills:
        skill_list = [s.strip().lower() for s in skills.split(",") if s.strip()]
        if skill_list:
            # We filter users who have ANY of the listed skills
            # Build an OR filter for skills names
            skill_filters = [Skill.name.ilike(f"%{s}%") for s in skill_list]
            query = query.join(User.skills).filter(or_(*skill_filters))

    if filters:
        query = query.filter(and_(*filters))

    # Get total count before pagination
    # Distinct is useful in case joins created duplicate user rows
    query = query.distinct()
    total = query.count()

    # Apply pagination
    offset = (page - 1) * size
    users = query.offset(offset).limit(size).all()

    # Format output items matching UserSearchItem schema
    results = []
    for user in users:
        results.append({
            "id": user.id,
            "full_name": user.full_name,
            "username": user.username,
            "headline": user.headline,
            "location": user.location,
            "company": user.company,
            "profile_picture": user.profile_picture,
            "skills": [s.name for s in user.skills]
        })

    return results, total
