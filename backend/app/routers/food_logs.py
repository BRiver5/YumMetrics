from datetime import date, datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import get_current_user
from app.models import FoodLog, User
from app.schemas import (
    DaySummaryOut,
    FoodLogCreate,
    FoodLogOut,
    FoodLogUpdate,
    TodaySummaryOut,
    WeeklyDayTotal,
    WeeklySummaryOut,
)

router = APIRouter(prefix="/api/food-logs", tags=["food-logs"])

MEAL_TYPES = ["breakfast", "lunch", "dinner", "snack"]


@router.get("", response_model=DaySummaryOut)
def list_for_date(
    date_: date | None = None,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    target = date_ or date.today()
    entries = (
        db.query(FoodLog)
        .filter(FoodLog.user_id == user.id, FoodLog.logged_date == target)
        .order_by(FoodLog.logged_at)
        .all()
    )
    total = sum(e.calories for e in entries)
    return DaySummaryOut(date=target, total_calories=total, entries=entries)


@router.post("", response_model=FoodLogOut, status_code=201)
def create_entry(
    payload: FoodLogCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    logged_at = payload.logged_at or datetime.utcnow()
    entry = FoodLog(
        user_id=user.id,
        food_name=payload.food_name,
        meal_type=payload.meal_type,
        calories=payload.calories,
        logged_at=logged_at,
        logged_date=logged_at.date(),
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry


def _get_entry_or_404(db: Session, entry_id: int, user_id: str) -> FoodLog:
    entry = db.get(FoodLog, entry_id)
    if entry is None or entry.user_id != user_id:
        raise HTTPException(status_code=404, detail="Food log entry not found")
    return entry


@router.patch("/{entry_id}", response_model=FoodLogOut)
def update_entry(
    entry_id: int,
    payload: FoodLogUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    entry = _get_entry_or_404(db, entry_id, user.id)
    if payload.food_name is not None:
        entry.food_name = payload.food_name
    if payload.meal_type is not None:
        entry.meal_type = payload.meal_type
    if payload.calories is not None:
        entry.calories = payload.calories
    db.commit()
    db.refresh(entry)
    return entry


@router.delete("/{entry_id}", status_code=204)
def delete_entry(entry_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    entry = _get_entry_or_404(db, entry_id, user.id)
    db.delete(entry)
    db.commit()


@router.get("/summary/today", response_model=TodaySummaryOut)
def today_summary(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    today = date.today()
    entries = (
        db.query(FoodLog)
        .filter(FoodLog.user_id == user.id, FoodLog.logged_date == today)
        .all()
    )
    by_meal = {meal: 0 for meal in MEAL_TYPES}
    for e in entries:
        by_meal[e.meal_type] = by_meal.get(e.meal_type, 0) + e.calories
    total = sum(e.calories for e in entries)
    return TodaySummaryOut(date=today, total_calories=total, by_meal=by_meal)


@router.get("/summary/weekly", response_model=WeeklySummaryOut)
def weekly_summary(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    today = date.today()
    start = today - timedelta(days=6)
    entries = (
        db.query(FoodLog)
        .filter(FoodLog.user_id == user.id, FoodLog.logged_date >= start, FoodLog.logged_date <= today)
        .all()
    )
    totals: dict[date, int] = {start + timedelta(days=i): 0 for i in range(7)}
    for e in entries:
        if e.logged_date in totals:
            totals[e.logged_date] += e.calories
    days = [WeeklyDayTotal(date=d, total_calories=totals[d]) for d in sorted(totals)]
    return WeeklySummaryOut(days=days)
