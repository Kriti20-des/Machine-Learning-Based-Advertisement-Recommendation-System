from fastapi import APIRouter, Depends, status, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List

from app.database.deps import get_db
from app.database.current_user import get_current_user
from app.models.user import User
from app.schemas.connections import ConnectionRequestResponse, ConnectionUserResponse
from app.services import connection_service

router = APIRouter(
    prefix="/connections",
    tags=["Connections System"],
)

@router.post("/request/{user_id}", status_code=status.HTTP_201_CREATED, summary="Send a connection request to a user")
async def request_connection(
    user_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    req = connection_service.send_connection_request(
        sender_id=current_user.id,
        receiver_id=user_id,
        db=db
    )
    from app.services import notification_service
    await notification_service.create_notification(
        db=db,
        user_id=user_id,
        sender_id=current_user.id,
        notif_type="connection_request",
        reference_id=req.id,
        content=f"{current_user.full_name} sent you a connection request."
    )
    return {"message": "Connection request sent successfully", "request_id": req.id, "status": req.status}

@router.get("/pending", response_model=List[ConnectionRequestResponse], summary="Get incoming pending connection requests")
def get_pending_requests(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return connection_service.get_pending_requests(user_id=current_user.id, db=db)

@router.post("/accept/{request_id}", summary="Accept a connection request")
async def accept_request(
    request_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    req = connection_service.accept_connection_request(
        request_id=request_id,
        user_id=current_user.id,
        db=db
    )
    from app.services import notification_service
    await notification_service.create_notification(
        db=db,
        user_id=req.requester_id,
        sender_id=current_user.id,
        notif_type="connection_accept",
        reference_id=req.id,
        content=f"{current_user.full_name} accepted your connection request."
    )
    return {"message": "Connection request accepted successfully", "request_id": req.id, "status": req.status}

@router.post("/reject/{request_id}", summary="Reject a connection request")
def reject_request(
    request_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    req = connection_service.reject_connection_request(
        request_id=request_id,
        user_id=current_user.id,
        db=db
    )
    return {"message": "Connection request rejected successfully", "request_id": req.id, "status": req.status}

@router.get("/my-connections", response_model=List[ConnectionUserResponse], summary="Get accepted connections list")
def get_my_connections(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return connection_service.get_connections(user_id=current_user.id, db=db)

@router.get("/status/{user_id}", summary="Get connection status with a target user")
def get_connection_status(
    user_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return connection_service.get_connection_status_info(
        current_user_id=current_user.id,
        target_user_id=user_id,
        db=db
    )

@router.delete("/remove/{user_id}", summary="Remove a connection or cancel a connection request")
def remove_connection(
    user_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return connection_service.remove_connection(
        user1_id=current_user.id,
        user2_id=user_id,
        db=db
    )


@router.get("/recommendations", summary="Get LinkedIn-like people recommendations")
def get_recommendations(
    limit: int = Query(10, ge=1, le=50, description="Max number of recommendations to return"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return connection_service.get_recommendations(
        user_id=current_user.id,
        db=db,
        limit=limit
    )

