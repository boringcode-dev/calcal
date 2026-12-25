import type { Food, FoodGroup, MacroTargets, MealKind, Nutrition, PlanRow, Recipe } from "./types";

export const SERVING_STEP = 0.5;
export const FAT_SERVING_STEP = 0.1;
const MAX_SERVINGS = 12;
const GROUP_ORDER: FoodGroup[] = ["protein", "carb", "fat", "vegetable"];

export function servingStepForGroup(group: FoodGroup): number {
	return group === "fat" ? FAT_SERVING_STEP : SERVING_STEP;
}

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

function roundToStep(value: number, step: number): number {
	const stepped = Math.round(value / step) * step;
	const clamped = Math.min(MAX_SERVINGS, Math.max(step, stepped));
	return Math.round(clamped * 10) / 10;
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
	randomize?: boolean;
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
		const food = input.randomize
			? candidates[Math.floor(Math.random() * candidates.length)]
			: candidates[0];
		if (!food) {
			continue;
		}
		const perServing = perServingNutrition(food);
		const step = servingStepForGroup(group);
		let servings = step;
		if (group !== "vegetable") {
			const nutrient = DOMINANT_NUTRIENT[group];
			const perServingNutrient = perServing[nutrient];
			servings =
				perServingNutrient > 0
					? roundToStep(input.target[nutrient] / perServingNutrient, step)
					: step;
		}
		chosen.push({ food, servings });
	}

	if (chosen.length === 0) {
		return [];
	}

	optimizeServings(chosen, input.target);

	return chosen.map((row) => ({ foodSlug: row.food.slug, servings: row.servings }));
}

function optimizeServings(chosen: ChosenFood[], target: MacroTargets, maxIterations = 80): void {
	let best = score(rowsNutrition(chosen), target);
	for (let iteration = 0; iteration < maxIterations; iteration += 1) {
		let improved = false;
		for (const row of chosen) {
			const step = servingStepForGroup(row.food.group);
			const original = row.servings;
			let bestServings = original;
			let bestError = best;
			for (const delta of [-step, step]) {
				const candidate = Math.round((original + delta) * 10) / 10;
				if (candidate < step - 1e-9 || candidate > MAX_SERVINGS + 1e-9) {
					continue;
				}
				row.servings = candidate;
				const error = score(rowsNutrition(chosen), target);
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
}

export interface AllocateFoodsToMealsInput {
	mealTargets: MacroTargets[];
	foods: Food[];
}

export function allocateFoodsToMeals(input: AllocateFoodsToMealsInput): PlanRow[][] {
	if (input.mealTargets.length === 0) {
		return [];
	}
	for (const target of input.mealTargets) {
		validateTarget(target);
	}
	const mealRows: ChosenFood[][] = input.mealTargets.map(() => []);
	const mealSlugs: Set<string>[] = input.mealTargets.map(() => new Set());
	const addFood = (mealIndex: number, food: Food) => {
		const slugs = mealSlugs[mealIndex];
		const rows = mealRows[mealIndex];
		if (!slugs || !rows || slugs.has(food.slug)) {
			return;
		}
		slugs.add(food.slug);
		rows.push({ food, servings: servingStepForGroup(food.group) });
	};
	for (const group of GROUP_ORDER) {
		const groupFoods = input.foods.filter((food) => food.group === group);
		if (groupFoods.length === 0) {
			continue;
		}
		const mealCount = input.mealTargets.length;
		for (let mealIndex = 0; mealIndex < mealCount; mealIndex += 1) {
			const food = groupFoods[mealIndex % groupFoods.length];
			if (food) {
				addFood(mealIndex, food);
			}
		}
		for (let index = mealCount; index < groupFoods.length; index += 1) {
			const food = groupFoods[index];
			if (food) {
				addFood((index - mealCount) % mealCount, food);
			}
		}
	}
	return mealRows.map((chosen, index) => {
		const target = input.mealTargets[index];
		if (!target || chosen.length === 0) {
			return [];
		}
		optimizeServings(chosen, target);
		return chosen.map((row) => ({ foodSlug: row.food.slug, servings: row.servings }));
	});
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

export function suggestRecipeMultiplier(recipe: Recipe, target: MacroTargets): number {
	validateTarget(target);
	let best = 0.5;
	let bestError = Number.POSITIVE_INFINITY;
	for (let step = 0; step <= 10; step += 1) {
		const multiplier = 0.5 + step * 0.5;
		const error = relativeMacroError(scaleNutrition(recipe.perServing, multiplier), target);
		if (error < bestError - 1e-9) {
			bestError = error;
			best = multiplier;
		}
	}
	return best;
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
