import type { Food, FoodGroup, MacroTargets, MealKind, Nutrition, PlanRow, Recipe } from "./types";

const SERVING_STEP = 0.5;
const MAX_SERVINGS = 12;
const GROUP_ORDER: FoodGroup[] = ["protein", "carb", "fat", "vegetable"];

const DOMINANT_NUTRIENT: Record<"protein" | "carb" | "fat", "protein" | "carbs" | "fat"> = {
	protein: "protein",
	carb: "carbs",
	fat: "fat",
};

export function foodServingGrams(food: Food): number {
	return food.servingG ?? 100;
}

export function perServingNutrition(food: Food): Nutrition {
	const factor = foodServingGrams(food) / 100;
	return {
		kcal: food.kcal * factor,
		protein: food.protein * factor,
		carbs: food.carbs * factor,
		fat: food.fat * factor,
	};
}

function isPureOil(food: Food): boolean {
	return food.fat >= 90;
}

function addNutrition(total: Nutrition, part: Nutrition): void {
	total.kcal += part.kcal;
	total.protein += part.protein;
	total.carbs += part.carbs;
	total.fat += part.fat;
}

function validateTarget(target: MacroTargets): void {
	const values = [target.kcal, target.protein, target.carbs, target.fat];
	if (values.some((value) => !Number.isFinite(value) || value < 0)) {
		throw new RangeError("Macro targets must be non-negative finite numbers");
	}
}

function validateRatios(ratios: number[]): void {
	if (ratios.length === 0) {
		throw new RangeError("At least one meal ratio is required");
	}
	if (ratios.some((ratio) => !Number.isFinite(ratio) || ratio < 0)) {
		throw new RangeError("Meal ratios must be non-negative finite numbers");
	}
	const total = ratios.reduce((sum, ratio) => sum + ratio, 0);
	if (Math.abs(total - 1) > 1e-6) {
		throw new RangeError("Meal ratios must total 1");
	}
}

export function splitBudget(daily: MacroTargets, ratios: number[]): MacroTargets[] {
	validateTarget(daily);
	validateRatios(ratios);
	return ratios.map((ratio) => ({
		kcal: daily.kcal * ratio,
		protein: daily.protein * ratio,
		carbs: daily.carbs * ratio,
		fat: daily.fat * ratio,
	}));
}

function candidateFoods(group: FoodGroup, foods: Food[], excluded: Set<string>): Food[] {
	const candidates = foods.filter(
		(food) => food.group === group && !excluded.has(food.slug) && !isPureOil(food),
	);
	if (group === "vegetable") {
		return candidates.sort((a, b) => a.kcal - b.kcal || a.slug.localeCompare(b.slug));
	}
	const nutrient = DOMINANT_NUTRIENT[group];
	return candidates.sort((a, b) => {
		const aDensity = a[nutrient] / Math.max(a.kcal, 1);
		const bDensity = b[nutrient] / Math.max(b.kcal, 1);
		return bDensity - aDensity || a.slug.localeCompare(b.slug);
	});
}

function roundToStep(value: number): number {
	const stepped = Math.round(value / SERVING_STEP) * SERVING_STEP;
	return Math.min(MAX_SERVINGS, Math.max(SERVING_STEP, stepped));
}

function score(total: Nutrition, target: MacroTargets): number {
	const terms = [
		(total.kcal - target.kcal) / Math.max(target.kcal, 100),
		(total.protein - target.protein) / Math.max(target.protein, 5),
		(total.carbs - target.carbs) / Math.max(target.carbs, 5),
		(total.fat - target.fat) / Math.max(target.fat, 5),
	];
	return terms.reduce((sum, term) => sum + term * term, 0);
}

interface ChosenFood {
	food: Food;
	servings: number;
}

function rowsNutrition(chosen: ChosenFood[]): Nutrition {
	const total: Nutrition = { kcal: 0, protein: 0, carbs: 0, fat: 0 };
	for (const row of chosen) {
		const perServing = perServingNutrition(row.food);
		addNutrition(total, {
			kcal: perServing.kcal * row.servings,
			protein: perServing.protein * row.servings,
			carbs: perServing.carbs * row.servings,
			fat: perServing.fat * row.servings,
		});
	}
	return total;
}

export interface PlanMealInput {
	target: MacroTargets;
	groups: FoodGroup[];
	foods: Food[];
	excludeSlugs?: string[];
}

export function planMeal(input: PlanMealInput): PlanRow[] {
	validateTarget(input.target);
	if (input.target.kcal <= 0) {
		return [];
	}

	const selected = GROUP_ORDER.filter((group) => input.groups.includes(group));
	const excluded = new Set(input.excludeSlugs ?? []);
	const chosen: ChosenFood[] = [];

	for (const group of selected) {
		const candidates = candidateFoods(group, input.foods, excluded);
		const food = candidates[0];
		if (!food) {
			continue;
		}
		const perServing = perServingNutrition(food);
		let servings = SERVING_STEP;
		if (group !== "vegetable") {
			const nutrient = DOMINANT_NUTRIENT[group];
			const perServingNutrient = perServing[nutrient];
			servings =
				perServingNutrient > 0
					? roundToStep(input.target[nutrient] / perServingNutrient)
					: SERVING_STEP;
		}
		chosen.push({ food, servings });
	}

	if (chosen.length === 0) {
		return [];
	}

	let best = score(rowsNutrition(chosen), input.target);
	for (let iteration = 0; iteration < 50; iteration += 1) {
		let improved = false;
		for (const row of chosen) {
			const original = row.servings;
			let bestServings = original;
			let bestError = best;
			for (const delta of [-SERVING_STEP, SERVING_STEP]) {
				const candidate = original + delta;
				if (candidate < SERVING_STEP || candidate > MAX_SERVINGS) {
					continue;
				}
				row.servings = candidate;
				const error = score(rowsNutrition(chosen), input.target);
				if (error < bestError - 1e-9) {
					bestError = error;
					bestServings = candidate;
				}
			}
			row.servings = bestServings;
			if (bestServings !== original) {
				best = bestError;
				improved = true;
			}
		}
		if (!improved) {
			break;
		}
	}

	return chosen.map((row) => ({ foodSlug: row.food.slug, servings: row.servings }));
}

export function mealNutrition(rows: PlanRow[], foods: Food[]): Nutrition {
	const bySlug = new Map(foods.map((food) => [food.slug, food]));
	const total: Nutrition = { kcal: 0, protein: 0, carbs: 0, fat: 0 };
	for (const row of rows) {
		const food = bySlug.get(row.foodSlug);
		if (!food) {
			continue;
		}
		const perServing = perServingNutrition(food);
		addNutrition(total, {
			kcal: perServing.kcal * row.servings,
			protein: perServing.protein * row.servings,
			carbs: perServing.carbs * row.servings,
			fat: perServing.fat * row.servings,
		});
	}
	return total;
}

function macroDistance(a: Nutrition, b: Nutrition): number {
	const terms = [
		(a.kcal - b.kcal) / 100,
		(a.protein - b.protein) / 20,
		(a.carbs - b.carbs) / 50,
		(a.fat - b.fat) / 20,
	];
	return terms.reduce((sum, term) => sum + term * term, 0);
}

export function similarFoods(food: Food, foods: Food[], limit = 3): Food[] {
	return foods
		.filter((candidate) => candidate.slug !== food.slug)
		.map((candidate) => ({ candidate, distance: macroDistance(food, candidate) }))
		.sort((a, b) => a.distance - b.distance || a.candidate.slug.localeCompare(b.candidate.slug))
		.slice(0, Math.max(0, limit))
		.map((entry) => entry.candidate);
}

export interface FillNextMealInput {
	target: MacroTargets;
	groups: FoodGroup[];
	foods: Food[];
	excludeSlugs: string[];
}

export function fillNextMeal(input: FillNextMealInput): PlanRow[] {
	return planMeal({
		target: input.target,
		groups: input.groups,
		foods: input.foods,
		excludeSlugs: input.excludeSlugs,
	});
}

function relativeMacroError(actual: Nutrition, target: MacroTargets): number {
	const terms = [
		(actual.kcal - target.kcal) / Math.max(target.kcal, 1),
		(actual.protein - target.protein) / Math.max(target.protein, 1),
		(actual.carbs - target.carbs) / Math.max(target.carbs, 1),
		(actual.fat - target.fat) / Math.max(target.fat, 1),
	];
	return terms.reduce((sum, term) => sum + term * term, 0);
}

export interface SuggestRecipesInput {
	target: MacroTargets;
	recipes: Recipe[];
	mealKind: MealKind;
	limit?: number;
}

export function suggestRecipes(input: SuggestRecipesInput): Recipe[] {
	validateTarget(input.target);
	return input.recipes
		.map((recipe) => ({
			recipe,
			score:
				relativeMacroError(recipe.perServing, input.target) +
				(recipe.mealKind === input.mealKind ? 0 : 0.5),
		}))
		.sort((a, b) => a.score - b.score || a.recipe.slug.localeCompare(b.recipe.slug))
		.slice(0, Math.max(0, input.limit ?? 3))
		.map((entry) => entry.recipe);
}

export function scaleNutrition(nutrition: Nutrition, factor: number): Nutrition {
	if (!Number.isFinite(factor) || factor < 0) {
		throw new RangeError("factor must be a non-negative finite number");
	}
	return {
		kcal: nutrition.kcal * factor,
		protein: nutrition.protein * factor,
		carbs: nutrition.carbs * factor,
		fat: nutrition.fat * factor,
	};
}
