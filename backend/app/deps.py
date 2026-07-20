import uuid

from fastapi import Header, HTTPException, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User


def get_current_user(
    x_device_id: str = Header(..., alias="X-Device-Id"),
    db: Session = Depends(get_db),
) -> User:
    try:
        uuid.UUID(x_device_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="X-Device-Id must be a valid UUID")

    user = db.get(User, x_device_id)
    if user is None:
        user = User(id=x_device_id)
        db.add(user)
        db.commit()
        db.refresh(user)
    return user
