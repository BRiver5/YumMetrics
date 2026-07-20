from sqlalchemy.orm import Session

from app.models import BrewPreset, Recipe, RecipeIngredient, RecipeStep

BUILTIN_RECIPES = [
    {
        "name": "Boiled Eggs",
        "emoji": "🥚",
        "ingredients": ["2 eggs", "Water", "Pinch of salt"],
        "steps": [
            ("Place eggs in a small pot and cover with cold water.", None),
            ("Bring the water to a gentle boil over medium-high heat.", None),
            ("Boil for 8 minutes for a firm yolk.", 480),
            ("Drain and cool eggs under cold running water before peeling.", None),
        ],
    },
    {
        "name": "Butter Pasta",
        "emoji": "🍝",
        "ingredients": ["200 g pasta", "2 tbsp butter", "Salt", "Grated parmesan", "Black pepper"],
        "steps": [
            ("Bring a large pot of salted water to a boil.", None),
            ("Cook pasta until al dente.", 600),
            ("Drain pasta, reserving a splash of the cooking water.", None),
            ("Toss hot pasta with butter and a splash of pasta water until glossy.", None),
            ("Top with parmesan and black pepper, serve immediately.", None),
        ],
    },
    {
        "name": "Simple Oatmeal",
        "emoji": "🥣",
        "ingredients": ["1/2 cup rolled oats", "1 cup milk or water", "Pinch of salt", "1 tsp honey"],
        "steps": [
            ("Combine oats, milk (or water), and salt in a small saucepan.", None),
            ("Bring to a gentle simmer over medium heat, stirring occasionally.", None),
            ("Simmer until thickened and creamy.", 300),
            ("Remove from heat and stir in honey to taste.", None),
            ("Let sit 1 minute before serving.", 60),
        ],
    },
    {
        "name": "Scrambled Eggs",
        "emoji": "🍳",
        "ingredients": ["3 eggs", "2 tbsp milk", "1 tbsp butter", "Salt and pepper"],
        "steps": [
            ("Whisk eggs, milk, salt, and pepper together in a bowl.", None),
            ("Melt butter in a nonstick pan over low-medium heat.", None),
            ("Pour in eggs and let sit a few seconds, then gently push and fold with a spatula.", None),
            ("Cook, folding occasionally, until softly set.", 180),
            ("Remove from heat while still slightly glossy; residual heat finishes them.", None),
        ],
    },
    {
        "name": "Greek Yogurt Bowl",
        "emoji": "🍓",
        "ingredients": ["1 cup Greek yogurt", "1/2 cup mixed berries", "1 tbsp honey", "2 tbsp granola"],
        "steps": [
            ("Spoon Greek yogurt into a bowl.", None),
            ("Top with mixed berries and granola.", None),
            ("Drizzle honey over the top and serve right away.", None),
        ],
    },
    {
        "name": "Grilled Cheese Sandwich",
        "emoji": "🥪",
        "ingredients": ["2 slices bread", "2 slices cheddar cheese", "1 tbsp butter"],
        "steps": [
            ("Butter one side of each bread slice.", None),
            ("Place cheese between the slices, buttered sides facing out.", None),
            ("Grill in a pan over medium heat until golden, about 3 minutes per side.", 180),
            ("Flip and cook the second side until golden and cheese has melted.", 180),
            ("Slice in half and serve warm.", None),
        ],
    },
    {
        "name": "Tomato Soup",
        "emoji": "🍅",
        "ingredients": [
            "1 tbsp olive oil",
            "1 small onion, chopped",
            "2 cloves garlic, minced",
            "800 g canned crushed tomatoes",
            "1 cup vegetable broth",
            "Salt and pepper",
        ],
        "steps": [
            ("Heat olive oil in a pot over medium heat and soften the onion.", 240),
            ("Add garlic and cook until fragrant, about 30 seconds.", None),
            ("Stir in crushed tomatoes and vegetable broth.", None),
            ("Simmer, stirring occasionally.", 600),
            ("Blend until smooth (or leave chunky), season with salt and pepper.", None),
        ],
    },
    {
        "name": "Avocado Toast",
        "emoji": "🥑",
        "ingredients": ["2 slices bread", "1 ripe avocado", "Salt, pepper, chili flakes", "Squeeze of lemon"],
        "steps": [
            ("Toast the bread slices until golden.", 180),
            ("Mash the avocado in a bowl with lemon juice, salt, and pepper.", None),
            ("Spread the mashed avocado over the toast.", None),
            ("Finish with a pinch of chili flakes and serve.", None),
        ],
    },
    {
        "name": "Veggie Stir Fry",
        "emoji": "🥦",
        "ingredients": [
            "1 tbsp vegetable oil",
            "2 cups mixed vegetables (broccoli, carrot, bell pepper)",
            "2 cloves garlic, minced",
            "2 tbsp soy sauce",
            "1 tsp sesame oil",
        ],
        "steps": [
            ("Heat vegetable oil in a wok or large pan over high heat.", None),
            ("Add garlic and stir-fry for 15 seconds until fragrant.", None),
            ("Add the mixed vegetables and stir-fry, tossing frequently.", 300),
            ("Add soy sauce and sesame oil, toss to coat, and serve hot.", None),
        ],
    },
    {
        "name": "Banana Pancakes",
        "emoji": "🥞",
        "ingredients": ["1 ripe banana", "1 cup flour", "1 cup milk", "1 egg", "1 tsp baking powder", "1 tbsp butter"],
        "steps": [
            ("Mash the banana in a bowl, then whisk in milk and egg.", None),
            ("Stir in flour and baking powder until just combined.", None),
            ("Melt butter in a nonstick pan over medium heat.", None),
            ("Pour in batter for each pancake and cook until bubbles form, about 2 minutes.", 120),
            ("Flip and cook the other side until golden, about 90 seconds.", 90),
        ],
    },
]

BUILTIN_BREW_PRESETS = [
    {"drink_name": "Green Tea", "emoji": "🍵", "default_duration_seconds": 180},
    {"drink_name": "Black Tea", "emoji": "☕", "default_duration_seconds": 240},
    {"drink_name": "Cold Brew", "emoji": "🧊", "default_duration_seconds": 43200},
    {"drink_name": "French Press", "emoji": "🫖", "default_duration_seconds": 240},
    {"drink_name": "Pour Over", "emoji": "☕", "default_duration_seconds": 210},
    {"drink_name": "Herbal Tea", "emoji": "🌿", "default_duration_seconds": 300},
]


def run_seed(db: Session) -> None:
    """Idempotent: adds any builtin recipes/presets missing by name, without
    touching ones that already exist (so re-running after adding new entries
    to the lists above fills in the gaps instead of requiring a DB reset)."""
    existing_recipe_names = {
        name for (name,) in db.query(Recipe.name).filter(Recipe.is_builtin.is_(True)).all()
    }
    for item in BUILTIN_RECIPES:
        if item["name"] in existing_recipe_names:
            continue
        recipe = Recipe(name=item["name"], emoji=item["emoji"], is_builtin=True, owner_id=None)
        db.add(recipe)
        db.flush()
        for i, ing in enumerate(item["ingredients"]):
            db.add(RecipeIngredient(recipe_id=recipe.id, text=ing, position=i))
        for i, (text, timer) in enumerate(item["steps"]):
            db.add(RecipeStep(recipe_id=recipe.id, text=text, position=i, timer_seconds=timer))
    db.commit()

    existing_preset_names = {name for (name,) in db.query(BrewPreset.drink_name).all()}
    for preset in BUILTIN_BREW_PRESETS:
        if preset["drink_name"] in existing_preset_names:
            continue
        db.add(BrewPreset(**preset))
    db.commit()
