export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface RecipeSummary {
  id: number;
  name: string;
  emoji: string;
  is_builtin: boolean;
  step_count: number;
  ingredient_preview: string[];
  is_saved: boolean;
  is_owned: boolean;
}

export interface RecipeIngredient {
  id: number;
  text: string;
  position: number;
}

export interface RecipeStep {
  id: number;
  text: string;
  position: number;
  timer_seconds: number | null;
}

export interface RecipeDetail {
  id: number;
  name: string;
  emoji: string;
  is_builtin: boolean;
  is_saved: boolean;
  is_owned: boolean;
  ingredients: RecipeIngredient[];
  steps: RecipeStep[];
}

export interface RecentRecipe {
  id: number;
  name: string;
  emoji: string;
  occurred_at: string;
}

export interface BrewPreset {
  id: number;
  drink_name: string;
  emoji: string;
  default_duration_seconds: number;
}

export interface BrewHistoryEntry {
  id: number;
  drink_name: string;
  emoji: string;
  duration_seconds: number;
  completed_at: string;
}

export interface FoodLogEntry {
  id: number;
  food_name: string;
  meal_type: MealType;
  calories: number;
  logged_at: string;
  logged_date: string;
}

export interface DaySummary {
  date: string;
  total_calories: number;
  entries: FoodLogEntry[];
}

export interface TodaySummary {
  date: string;
  total_calories: number;
  by_meal: Record<MealType, number>;
}

export interface WeeklyDayTotal {
  date: string;
  total_calories: number;
}

export interface WeeklySummary {
  days: WeeklyDayTotal[];
}
