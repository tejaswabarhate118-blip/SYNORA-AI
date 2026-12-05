from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import desc
from app.db.session import get_db
from app.models.user import User
from app.models.notification import SmartNotification
from app.api.deps import get_current_user

router = APIRouter()

@router.get("")
def get_notifications(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    notifs = db.query(SmartNotification).filter(
        SmartNotification.user_id == current_user.id
    ).order_by(desc(SmartNotification.created_at)).limit(30).all()

    unread_count = sum(1 for n in notifs if not n.is_read)

    return {
        "notifications": [
            {
                "id": n.id,
                "title": n.title,
                "message": n.message,
                "notification_type": n.notification_type,
                "is_read": n.is_read,
                "action_link": n.action_link,
                "created_at": n.created_at.isoformat()
            }
            for n in notifs
        ],
        "unread_count": unread_count
    }

@router.put("/{id}/read")
def mark_read(
    id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    notif = db.query(SmartNotification).filter(
        SmartNotification.id == id,
        SmartNotification.user_id == current_user.id
    ).first()
    if not notif:
        raise HTTPException(status_code=404, detail="Notification not found")
    notif.is_read = True
    db.commit()
    return {"status": "success", "id": id, "is_read": True}

@router.post("/mark-all-read")
def mark_all_read(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db.query(SmartNotification).filter(
        SmartNotification.user_id == current_user.id,
        SmartNotification.is_read == False
    ).update({"is_read": True})
    db.commit()
    return {"status": "success", "message": "All notifications marked as read"}
