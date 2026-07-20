from datetime import datetime, date
from typing import Literal

from pydantic import BaseModel, Field, field_validator

MealType = Literal["breakfast", "lunch", "dinner", "snack"]
ActivityType = Literal["viewed", "cooked"]


# ---------- Recipes ----------


class RecipeIngredientIn(BaseModel):
    text: str = Field(min_length=1, max_length=200)


class RecipeStepIn(BaseModel):
    text: str = Field(min_length=1, max_length=500)
    timer_seconds: int | None = Field(default=None, ge=1, le=86400)


class RecipeCreate(BaseModel):
    name: str = Field(min_length=1, max_length=200)
    emoji: str = Field(default="🍽️", max_length=8)
    ingredients: list[RecipeIngredientIn] = Field(min_length=1)
    steps: list[RecipeStepIn] = Field(min_length=1)


class RecipeIngredientOut(BaseModel):
    id: int
    text: str
    position: int

    model_config = {"from_attributes": True}


class RecipeStepOut(BaseModel):
    id: int
    text: str
    position: int
    timer_seconds: int | None

    model_config = {"from_attributes": True}


class RecipeSummaryOut(BaseModel):
    id: int
    name: str
    emoji: str
    is_builtin: bool
    step_count: int
    ingredient_preview: list[str]
    is_saved: bool
    is_owned: bool

    model_config = {"from_attributes": True}


class RecipeDetailOut(BaseModel):
    id: int
    name: str
    emoji: str
    is_builtin: bool
    is_saved: bool
    is_owned: bool
    ingredients: list[RecipeIngredientOut]
    steps: list[RecipeStepOut]

    model_config = {"from_attributes": True}


class RecipeActivityIn(BaseModel):
    type: ActivityType


class RecentRecipeOut(BaseModel):
    id: int
    name: str
    emoji: str
    occurred_at: datetime

    model_config = {"from_attributes": True}


# ---------- Brew ----------


class BrewPresetOut(BaseModel):
    id: int
    drink_name: str
    emoji: str
    default_duration_seconds: int

    model_config = {"from_attributes": True}


class BrewDurationUpdate(BaseModel):
    duration_seconds: int = Field(ge=5, le=86400)


class BrewHistoryCreate(BaseModel):
    drink_name: str = Field(min_length=1, max_length=100)
    emoji: str = Field(default="☕", max_length=8)
    duration_seconds: int = Field(ge=1, le=86400)


class BrewHistoryOut(BaseModel):
    id: int
    drink_name: str
    emoji: str
    duration_seconds: int
    completed_at: datetime

    model_config = {"from_attributes": True}


# ---------- Food logs ----------


class FoodLogCreate(BaseModel):
    food_name: str = Field(min_length=1, max_length=200)
    meal_type: MealType
    calories: int = Field(ge=0, le=20000)
    logged_at: datetime | None = None


class FoodLogUpdate(BaseModel):
    food_name: str | None = Field(default=None, min_length=1, max_length=200)
    meal_type: MealType | None = None
    calories: int | None = Field(default=None, ge=0, le=20000)

    @field_validator("food_name")
    @classmethod
    def strip_name(cls, v: str | None) -> str | None:
        return v.strip() if v else v


class FoodLogOut(BaseModel):
    id: int
    food_name: str
    meal_type: MealType
    calories: int
    logged_at: datetime
    logged_date: date

    model_config = {"from_attributes": True}


class DaySummaryOut(BaseModel):
    date: date
    total_calories: int
    entries: list[FoodLogOut]


class TodaySummaryOut(BaseModel):
    date: date
    total_calories: int
    by_meal: dict[str, int]


class WeeklyDayTotal(BaseModel):
    date: date
    total_calories: int


class WeeklySummaryOut(BaseModel):
    days: list[WeeklyDayTotal]
