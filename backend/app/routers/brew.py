from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import get_current_user
from app.models import BrewHistory, BrewPreset, User, UserBrewPref
from app.schemas import BrewDurationUpdate, BrewHistoryCreate, BrewHistoryOut, BrewPresetOut

router = APIRouter(prefix="/api/brew", tags=["brew"])


@router.get("/presets", response_model=list[BrewPresetOut])
def list_presets(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    presets = db.query(BrewPreset).order_by(BrewPreset.id).all()
    overrides = {
        p.preset_id: p.duration_seconds
        for p in db.query(UserBrewPref).filter(UserBrewPref.user_id == user.id).all()
    }
    return [
        BrewPresetOut(
            id=p.id,
            drink_name=p.drink_name,
            emoji=p.emoji,
            default_duration_seconds=overrides.get(p.id, p.default_duration_seconds),
        )
        for p in presets
    ]


@router.patch("/presets/{preset_id}/default-duration", response_model=BrewPresetOut)
def update_default_duration(
    preset_id: int,
    payload: BrewDurationUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    preset = db.get(BrewPreset, preset_id)
    if preset is None:
        raise HTTPException(status_code=404, detail="Brew preset not found")

    pref = (
        db.query(UserBrewPref)
        .filter(UserBrewPref.preset_id == preset_id, UserBrewPref.user_id == user.id)
        .first()
    )
    if pref is None:
        pref = UserBrewPref(preset_id=preset_id, user_id=user.id, duration_seconds=payload.duration_seconds)
        db.add(pref)
    else:
        pref.duration_seconds = payload.duration_seconds
    db.commit()

    return BrewPresetOut(
        id=preset.id,
        drink_name=preset.drink_name,
        emoji=preset.emoji,
        default_duration_seconds=payload.duration_seconds,
    )


@router.post("/history", response_model=BrewHistoryOut, status_code=201)
def log_brew(
    payload: BrewHistoryCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    entry = BrewHistory(
        user_id=user.id,
        drink_name=payload.drink_name,
        emoji=payload.emoji,
        duration_seconds=payload.duration_seconds,
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry


@router.get("/history/last", response_model=BrewHistoryOut | None)
def last_brew(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    entry = (
        db.query(BrewHistory)
        .filter(BrewHistory.user_id == user.id)
        .order_by(BrewHistory.completed_at.desc())
        .first()
    )
    return entry
