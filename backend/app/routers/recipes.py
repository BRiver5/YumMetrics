from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import get_current_user
from app.models import Recipe, RecipeActivity, RecipeIngredient, RecipeStep, SavedRecipe, User
from app.schemas import (
    RecentRecipeOut,
    RecipeActivityIn,
    RecipeCreate,
    RecipeDetailOut,
    RecipeSummaryOut,
)

router = APIRouter(prefix="/api/recipes", tags=["recipes"])


def _saved_ids(db: Session, user_id: str) -> set[int]:
    rows = db.query(SavedRecipe.recipe_id).filter(SavedRecipe.user_id == user_id).all()
    return {r[0] for r in rows}


def _to_summary(recipe: Recipe, saved_ids: set[int], user_id: str) -> RecipeSummaryOut:
    ingredients = sorted(recipe.ingredients, key=lambda i: i.position)
    preview = [i.text for i in ingredients[:3]]
    if len(ingredients) > 3:
        preview[-1] = preview[-1] + "…"
    return RecipeSummaryOut(
        id=recipe.id,
        name=recipe.name,
        emoji=recipe.emoji,
        is_builtin=recipe.is_builtin,
        step_count=len(recipe.steps),
        ingredient_preview=preview,
        is_saved=recipe.id in saved_ids or recipe.owner_id == user_id,
        is_owned=recipe.owner_id == user_id,
    )


@router.get("", response_model=list[RecipeSummaryOut])
def list_recipes(
    scope: str = "all",
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    query = db.query(Recipe).filter(
        or_(Recipe.is_builtin.is_(True), Recipe.owner_id == user.id)
    )
    if scope == "builtin":
        query = query.filter(Recipe.is_builtin.is_(True))
    elif scope == "mine":
        query = query.filter(Recipe.owner_id == user.id)

    recipes = query.order_by(Recipe.is_builtin.desc(), Recipe.created_at).all()
    saved_ids = _saved_ids(db, user.id)

    if scope == "saved":
        recipes = [r for r in recipes if r.id in saved_ids or r.owner_id == user.id]

    return [_to_summary(r, saved_ids, user.id) for r in recipes]


@router.post("", response_model=RecipeDetailOut, status_code=201)
def create_recipe(
    payload: RecipeCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    recipe = Recipe(name=payload.name, emoji=payload.emoji, owner_id=user.id, is_builtin=False)
    db.add(recipe)
    db.flush()
    for i, ing in enumerate(payload.ingredients):
        db.add(RecipeIngredient(recipe_id=recipe.id, text=ing.text, position=i))
    for i, step in enumerate(payload.steps):
        db.add(RecipeStep(recipe_id=recipe.id, text=step.text, position=i, timer_seconds=step.timer_seconds))
    db.commit()
    db.refresh(recipe)
    return _to_detail(recipe, db, user.id)


def _to_detail(recipe: Recipe, db: Session, user_id: str) -> RecipeDetailOut:
    saved_ids = _saved_ids(db, user_id)
    return RecipeDetailOut(
        id=recipe.id,
        name=recipe.name,
        emoji=recipe.emoji,
        is_builtin=recipe.is_builtin,
        is_saved=recipe.id in saved_ids or recipe.owner_id == user_id,
        is_owned=recipe.owner_id == user_id,
        ingredients=sorted(recipe.ingredients, key=lambda i: i.position),
        steps=sorted(recipe.steps, key=lambda s: s.position),
    )


def _get_recipe_or_404(db: Session, recipe_id: int) -> Recipe:
    recipe = db.get(Recipe, recipe_id)
    if recipe is None:
        raise HTTPException(status_code=404, detail="Recipe not found")
    return recipe


@router.get("/recent", response_model=RecentRecipeOut | None)
def recent_recipe(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    activity = (
        db.query(RecipeActivity)
        .filter(RecipeActivity.user_id == user.id)
        .order_by(RecipeActivity.occurred_at.desc())
        .first()
    )
    if activity is None:
        return None
    recipe = db.get(Recipe, activity.recipe_id)
    if recipe is None:
        return None
    return RecentRecipeOut(id=recipe.id, name=recipe.name, emoji=recipe.emoji, occurred_at=activity.occurred_at)


@router.get("/{recipe_id}", response_model=RecipeDetailOut)
def get_recipe(recipe_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    recipe = _get_recipe_or_404(db, recipe_id)
    return _to_detail(recipe, db, user.id)


@router.delete("/{recipe_id}", status_code=204)
def delete_recipe(recipe_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    recipe = _get_recipe_or_404(db, recipe_id)
    if recipe.owner_id != user.id:
        raise HTTPException(status_code=403, detail="Cannot delete a recipe you don't own")
    db.query(SavedRecipe).filter(SavedRecipe.recipe_id == recipe_id).delete()
    db.query(RecipeActivity).filter(RecipeActivity.recipe_id == recipe_id).delete()
    db.delete(recipe)
    db.commit()


@router.post("/{recipe_id}/save", status_code=204)
def save_recipe(recipe_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    _get_recipe_or_404(db, recipe_id)
    exists = (
        db.query(SavedRecipe)
        .filter(SavedRecipe.recipe_id == recipe_id, SavedRecipe.user_id == user.id)
        .first()
    )
    if exists is None:
        db.add(SavedRecipe(recipe_id=recipe_id, user_id=user.id))
        db.commit()


@router.delete("/{recipe_id}/save", status_code=204)
def unsave_recipe(recipe_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    db.query(SavedRecipe).filter(
        SavedRecipe.recipe_id == recipe_id, SavedRecipe.user_id == user.id
    ).delete()
    db.commit()


@router.post("/save-all-builtin", status_code=204)
def save_all_builtin(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    builtin_ids = [r.id for r in db.query(Recipe).filter(Recipe.is_builtin.is_(True)).all()]
    saved_ids = _saved_ids(db, user.id)
    for rid in builtin_ids:
        if rid not in saved_ids:
            db.add(SavedRecipe(recipe_id=rid, user_id=user.id))
    db.commit()


@router.post("/{recipe_id}/activity", status_code=204)
def log_activity(
    recipe_id: int,
    payload: RecipeActivityIn,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    _get_recipe_or_404(db, recipe_id)
    db.add(RecipeActivity(recipe_id=recipe_id, user_id=user.id, type=payload.type))
    db.commit()
