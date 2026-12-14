CREATE TABLE foods (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT UNIQUE NOT NULL,
  name_vi TEXT NOT NULL,
  name_en TEXT,
  category TEXT NOT NULL CHECK (category IN ('protein', 'carb', 'fat', 'mixed')),
  food_group TEXT NOT NULL CHECK (food_group IN ('protein', 'carb', 'fat', 'vegetable')),
  kcal REAL NOT NULL CHECK (kcal >= 0),
  protein REAL NOT NULL CHECK (protein >= 0),
  carbs REAL NOT NULL CHECK (carbs >= 0),
  fat REAL NOT NULL CHECK (fat >= 0),
  serving_g REAL CHECK (serving_g IS NULL OR serving_g > 0),
  serving_label_vi TEXT,
  serving_label_en TEXT,
  source_code TEXT NOT NULL,
  source_url TEXT NOT NULL
);

CREATE INDEX idx_foods_category ON foods (category);
CREATE INDEX idx_foods_group ON foods (food_group);

CREATE TABLE recipes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT UNIQUE NOT NULL,
  name_vi TEXT NOT NULL,
  name_en TEXT,
  meal_kind TEXT NOT NULL CHECK (meal_kind IN ('breakfast', 'main', 'snack')),
  servings INTEGER NOT NULL CHECK (servings > 0),
  steps_vi TEXT NOT NULL,
  steps_en TEXT NOT NULL,
  source_code TEXT NOT NULL,
  source_url TEXT NOT NULL
);

CREATE INDEX idx_recipes_kind ON recipes (meal_kind);

CREATE TABLE recipe_ingredients (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  recipe_id INTEGER NOT NULL REFERENCES recipes (id) ON DELETE CASCADE,
  name_vi TEXT NOT NULL,
  name_en TEXT,
  grams REAL NOT NULL CHECK (grams > 0),
  kcal_per_100g REAL NOT NULL CHECK (kcal_per_100g >= 0),
  protein_per_100g REAL NOT NULL CHECK (protein_per_100g >= 0),
  carbs_per_100g REAL NOT NULL CHECK (carbs_per_100g >= 0),
  fat_per_100g REAL NOT NULL CHECK (fat_per_100g >= 0),
  source_code TEXT NOT NULL
);

CREATE INDEX idx_recipe_ingredients_recipe ON recipe_ingredients (recipe_id);
