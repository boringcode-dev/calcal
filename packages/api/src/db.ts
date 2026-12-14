import type {
	Food,
	FoodCategory,
	FoodGroup,
	MealKind,
	Nutrition,
	Recipe,
	RecipeIngredient,
} from "./types";
import { foldVi } from "./normalize";

interface FoodRow {
	id: number;
	slug: string;
	name_vi: string;
	name_en: string | null;
	category: string;
	food_group: string;
	kcal: number;
	protein: number;
	carbs: number;
	fat: number;
	serving_g: number | null;
	serving_label_vi: string | null;
	serving_label_en: string | null;
	source_code: string;
	source_url: string;
}

interface RecipeRow {
	id: number;
	slug: string;
	name_vi: string;
	name_en: string | null;
	meal_kind: string;
	servings: number;
	steps_vi: string;
	steps_en: string;
	source_code: string;
	source_url: string;
}

interface IngredientRow {
	recipe_id: number;
	name_vi: string;
	name_en: string | null;
	grams: number;
	kcal_per_100g: number;
	protein_per_100g: number;
	carbs_per_100g: number;
	fat_per_100g: number;
	source_code: string;
}

const CATEGORIES: readonly FoodCategory[] = ["protein", "carb", "fat", "mixed"];
const GROUPS: readonly FoodGroup[] = ["protein", "carb", "fat", "vegetable"];
const MEAL_KINDS: readonly MealKind[] = ["breakfast", "main", "snack"];

function asCategory(value: string): FoodCategory {
	if (!CATEGORIES.includes(value as FoodCategory)) {
		throw new Error(`Unknown food category in database: ${value}`);
	}
	return value as FoodCategory;
}

function asGroup(value: string): FoodGroup {
	if (!GROUPS.includes(value as FoodGroup)) {
		throw new Error(`Unknown food group in database: ${value}`);
	}
	return value as FoodGroup;
}

function asMealKind(value: string): MealKind {
	if (!MEAL_KINDS.includes(value as MealKind)) {
		throw new Error(`Unknown meal kind in database: ${value}`);
	}
	return value as MealKind;
}

function mapFood(row: FoodRow): Food {
	return {
		id: row.id,
		slug: row.slug,
		nameVi: row.name_vi,
		nameEn: row.name_en,
		category: asCategory(row.category),
		group: asGroup(row.food_group),
		kcal: row.kcal,
		protein: row.protein,
		carbs: row.carbs,
		fat: row.fat,
		servingG: row.serving_g,
		servingLabelVi: row.serving_label_vi,
		servingLabelEn: row.serving_label_en,
		sourceCode: row.source_code,
		sourceUrl: row.source_url,
	};
}

function mapIngredient(row: IngredientRow): RecipeIngredient {
	return {
		nameVi: row.name_vi,
		nameEn: row.name_en,
		grams: row.grams,
		kcalPer100g: row.kcal_per_100g,
		proteinPer100g: row.protein_per_100g,
		carbsPer100g: row.carbs_per_100g,
		fatPer100g: row.fat_per_100g,
		sourceCode: row.source_code,
	};
}

function nutritionFromIngredients(ingredients: RecipeIngredient[]): Nutrition {
	const total: Nutrition = { kcal: 0, protein: 0, carbs: 0, fat: 0 };
	for (const ingredient of ingredients) {
		const factor = ingredient.grams / 100;
		total.kcal += ingredient.kcalPer100g * factor;
		total.protein += ingredient.proteinPer100g * factor;
		total.carbs += ingredient.carbsPer100g * factor;
		total.fat += ingredient.fatPer100g * factor;
	}
	return total;
}

function mapRecipe(row: RecipeRow, ingredients: RecipeIngredient[]): Recipe {
	const total = nutritionFromIngredients(ingredients);
	const servings = row.servings;
	return {
		id: row.id,
		slug: row.slug,
		nameVi: row.name_vi,
		nameEn: row.name_en,
		mealKind: asMealKind(row.meal_kind),
		servings,
		stepsVi: row.steps_vi,
		stepsEn: row.steps_en,
		sourceCode: row.source_code,
		sourceUrl: row.source_url,
		ingredients,
		total,
		perServing: {
			kcal: total.kcal / servings,
			protein: total.protein / servings,
			carbs: total.carbs / servings,
			fat: total.fat / servings,
		},
	};
}

async function loadIngredients(
	db: D1Database,
	recipeIds: number[],
): Promise<Map<number, RecipeIngredient[]>> {
	const grouped = new Map<number, RecipeIngredient[]>();
	if (recipeIds.length === 0) {
		return grouped;
	}
	const placeholders = recipeIds.map(() => "?").join(", ");
	const { results } = await db
		.prepare(
			`SELECT recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g,
			        carbs_per_100g, fat_per_100g, source_code
			 FROM recipe_ingredients
			 WHERE recipe_id IN (${placeholders})
			 ORDER BY id`,
		)
		.bind(...recipeIds)
		.all<IngredientRow>();
	for (const row of results) {
		const list = grouped.get(row.recipe_id) ?? [];
		list.push(mapIngredient(row));
		grouped.set(row.recipe_id, list);
	}
	return grouped;
}

export async function listFoods(
	db: D1Database,
	options: { category?: FoodCategory; q?: string } = {},
): Promise<Food[]> {
	const baseQuery =
		"SELECT id, slug, name_vi, name_en, category, food_group, kcal, protein, carbs, fat, serving_g, serving_label_vi, serving_label_en, source_code, source_url FROM foods";
	const statement = options.category
		? db.prepare(`${baseQuery} WHERE category = ? ORDER BY name_vi`).bind(options.category)
		: db.prepare(`${baseQuery} ORDER BY name_vi`);
	const { results } = await statement.all<FoodRow>();
	const foods = results.map(mapFood);
	if (!options.q) {
		return foods;
	}
	const needle = foldVi(options.q);
	return foods.filter(
		(food) =>
			foldVi(food.nameVi).includes(needle) ||
			(food.nameEn !== null && foldVi(food.nameEn).includes(needle)),
	);
}

export async function getFood(db: D1Database, slug: string): Promise<Food | null> {
	const row = await db
		.prepare(
			`SELECT id, slug, name_vi, name_en, category, food_group, kcal, protein, carbs, fat,
			        serving_g, serving_label_vi, serving_label_en, source_code, source_url
			 FROM foods WHERE slug = ?`,
		)
		.bind(slug)
		.first<FoodRow>();
	return row ? mapFood(row) : null;
}

export async function listRecipes(
	db: D1Database,
	options: { kind?: MealKind; q?: string } = {},
): Promise<Recipe[]> {
	const baseQuery =
		"SELECT id, slug, name_vi, name_en, meal_kind, servings, steps_vi, steps_en, source_code, source_url FROM recipes";
	const statement = options.kind
		? db.prepare(`${baseQuery} WHERE meal_kind = ? ORDER BY name_vi`).bind(options.kind)
		: db.prepare(`${baseQuery} ORDER BY name_vi`);
	const { results } = await statement.all<RecipeRow>();
	const ingredients = await loadIngredients(
		db,
		results.map((row) => row.id),
	);
	const recipes = results.map((row) => mapRecipe(row, ingredients.get(row.id) ?? []));
	if (!options.q) {
		return recipes;
	}
	const needle = foldVi(options.q);
	return recipes.filter(
		(recipe) =>
			foldVi(recipe.nameVi).includes(needle) ||
			(recipe.nameEn !== null && foldVi(recipe.nameEn).includes(needle)),
	);
}

export async function getRecipe(db: D1Database, slug: string): Promise<Recipe | null> {
	const row = await db
		.prepare(
			`SELECT id, slug, name_vi, name_en, meal_kind, servings, steps_vi, steps_en,
			        source_code, source_url
			 FROM recipes WHERE slug = ?`,
		)
		.bind(slug)
		.first<RecipeRow>();
	if (!row) {
		return null;
	}
	const ingredients = await loadIngredients(db, [row.id]);
	return mapRecipe(row, ingredients.get(row.id) ?? []);
}
