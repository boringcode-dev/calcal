import {
	allocateFoodsToMeals,
	computeBmr,
	computeMacros,
	mealNutrition,
	planMeal,
	resolveMacroProfile,
	SERVING_STEP,
	scaleNutrition,
	servingStepForGroup,
	suggestRecipeMultiplier,
	targetKcal,
	tdee,
	WEIGHT_GOALS,
} from "@calcal/calc";
import type {
	Food,
	FoodGroup,
	MacroTargets,
	Nutrition,
	PlanRow,
	Recipe,
	WeightGoal,
} from "@calcal/calc";
import type { Meta } from "@calcal/api";
import type { Dict } from "@calcal/i18n";

export const ALL_GROUPS: readonly FoodGroup[] = ["protein", "carb", "fat", "vegetable"];
export const GOAL_LABEL_KEYS: Record<WeightGoal, "goalLose" | "goalMaintain" | "goalGain"> = {
	lose: "goalLose",
	maintain: "goalMaintain",
	gain: "goalGain",
};
const RATIO_TOLERANCE = 0.01;
const MAX_SERVINGS = 12;
const MULTIPLIER_STEP = 0.5;
const MULTIPLIER_MIN = 0.5;
const MULTIPLIER_MAX = 5;

export interface PlannerTargets {
	kcal: number;
	protein: number;
	carbs: number;
	fat: number;
	goal: WeightGoal;
	pace: number;
}

export interface MealRecipe {
	slug: string;
	multiplier: number;
}

export interface MealState {
	id: string;
	kind: "main" | "snack";
	groups: FoodGroup[];
	rows: PlanRow[];
	recipe: MealRecipe | null;
}

export interface PlannerState {
	targets: PlannerTargets;
	mainCount: number;
	snackCount: number;
	ratios: number[];
	meals: MealState[];
}

export interface TargetsFormState {
	kcal: string;
	protein: string;
	carbs: string;
	fat: string;
	goal: WeightGoal;
	pace: number;
}

export type TargetsFormErrors = Partial<Record<"kcal" | "protein" | "carbs" | "fat", string>>;

function parseNumber(value: string | null): number | null {
	if (value === null) {
		return null;
	}
	const normalized = value.trim().replace(",", ".");
	if (normalized === "") {
		return null;
	}
	const parsed = Number(normalized);
	return Number.isFinite(parsed) ? parsed : null;
}

export function equalRatios(count: number): number[] {
	if (count <= 0) {
		return [];
	}
	const base = Math.floor((100 / count) * 100) / 100;
	const ratios = Array.from({ length: count }, () => base);
	const diff = Math.round((100 - base * count) * 100) / 100;
	const lastIndex = count - 1;
	ratios[lastIndex] = Math.round(((ratios[lastIndex] ?? 0) + diff) * 100) / 100;
	return ratios;
}

export function scaleTargets(daily: PlannerTargets, ratioPercent: number): MacroTargets {
	const factor = ratioPercent / 100;
	return {
		kcal: daily.kcal * factor,
		protein: daily.protein * factor,
		carbs: daily.carbs * factor,
		fat: daily.fat * factor,
	};
}

export function ratioTotal(ratios: number[]): number {
	return Math.round(ratios.reduce((sum, ratio) => sum + ratio, 0) * 100) / 100;
}

export function isRatioValid(ratios: number[]): boolean {
	return Math.abs(ratioTotal(ratios) - 100) <= RATIO_TOLERANCE;
}

export function defaultTargets(meta: Meta): PlannerTargets {
	const d = meta.defaults;
	const profile = {
		sex: d.sex,
		age: d.age,
		weightKg: d.weightKg,
		heightCm: d.heightCm,
		activity: d.activity,
		bodyFatPct: null,
	};
	const bmr = computeBmr(profile);
	const factor = meta.activityFactors.find((entry) => entry.id === d.activity)?.factor ?? 1.2;
	const tdeeKcal = tdee(bmr.primary, factor);
	const kcal = targetKcal(tdeeKcal, d.goal, d.paceKgPerWeek, meta.energy.kcalPerKgFat);
	const macros = computeMacros({
		kcal,
		weightKg: d.weightKg,
		goal: resolveMacroProfile(d.goal, null),
		proteinGPerKg: meta.macroRanges.proteinGPerKg,
		fatEnergyPct: meta.macroRanges.fatEnergyPct,
		fatFloorGPerKg: meta.macroRanges.fatFloorGPerKg,
		atwater: {
			protein: meta.energy.proteinKcalPerG,
			carbs: meta.energy.carbsKcalPerG,
			fat: meta.energy.fatKcalPerG,
		},
	});
	return {
		kcal,
		protein: macros.protein,
		carbs: macros.carbs,
		fat: macros.fat,
		goal: d.goal,
		pace: d.paceKgPerWeek,
	};
}

// Handoff targets come from the calculator and may fall outside the manual
// form's bounds for very small profiles or very high totals. Only reject
// non-positive or absurdly large values here.
const HANDOFF_KCAL_MAX = 20000;
const HANDOFF_MACRO_MAX_G = 5000;

function validHandoffTargets(kcal: number, protein: number, carbs: number, fat: number): boolean {
	return (
		Number.isFinite(kcal) &&
		Number.isFinite(protein) &&
		Number.isFinite(carbs) &&
		Number.isFinite(fat) &&
		kcal > 0 &&
		kcal <= HANDOFF_KCAL_MAX &&
		protein >= 0 &&
		carbs >= 0 &&
		fat >= 0 &&
		protein <= HANDOFF_MACRO_MAX_G &&
		carbs <= HANDOFF_MACRO_MAX_G &&
		fat <= HANDOFF_MACRO_MAX_G
	);
}

function normalizeGoal(value: unknown, meta: Meta): WeightGoal {
	if (typeof value === "string") {
		if (value === "recomp") {
			return "maintain";
		}
		if (value === "muscle") {
			return "gain";
		}
		if (WEIGHT_GOALS.includes(value as WeightGoal)) {
			return value as WeightGoal;
		}
	}
	return meta.defaults.goal;
}

function normalizePace(value: number | null, meta: Meta): number {
	return value !== null && value >= meta.limits.paceMin && value <= meta.limits.paceMax
		? value
		: meta.defaults.paceKgPerWeek;
}

export function parseTargets(search: URLSearchParams, meta: Meta): PlannerTargets | null {
	const kcal = parseNumber(search.get("kcal"));
	const protein = parseNumber(search.get("protein"));
	const carbs = parseNumber(search.get("carbs"));
	const fat = parseNumber(search.get("fat"));
	if (kcal === null || protein === null || carbs === null || fat === null) {
		return null;
	}
	if (!validHandoffTargets(kcal, protein, carbs, fat)) {
		return null;
	}
	return {
		kcal,
		protein,
		carbs,
		fat,
		goal: normalizeGoal(search.get("goal"), meta),
		pace: normalizePace(parseNumber(search.get("pace")), meta),
	};
}

const TARGETS_STORAGE_KEY = "calcal.an.targets";

export function loadStoredTargets(meta: Meta): PlannerTargets | null {
	try {
		const raw = localStorage.getItem(TARGETS_STORAGE_KEY);
		if (!raw) {
			return null;
		}
		const parsed: unknown = JSON.parse(raw);
		if (typeof parsed !== "object" || parsed === null) {
			return null;
		}
		const record = parsed as Record<string, unknown>;
		const kcal = typeof record.kcal === "number" ? record.kcal : null;
		const protein = typeof record.protein === "number" ? record.protein : null;
		const carbs = typeof record.carbs === "number" ? record.carbs : null;
		const fat = typeof record.fat === "number" ? record.fat : null;
		if (kcal === null || protein === null || carbs === null || fat === null) {
			return null;
		}
		if (!validHandoffTargets(kcal, protein, carbs, fat)) {
			return null;
		}
		return {
			kcal,
			protein,
			carbs,
			fat,
			goal: normalizeGoal(record.goal, meta),
			pace: normalizePace(typeof record.pace === "number" ? record.pace : null, meta),
		};
	} catch {
		return null;
	}
}

export function saveTargets(targets: PlannerTargets): void {
	try {
		localStorage.setItem(TARGETS_STORAGE_KEY, JSON.stringify(targets));
	} catch {
		// Persisting the targets is best-effort.
	}
}

function createMeal(
	index: number,
	mainCount: number,
	targets: PlannerTargets,
	ratioPercent: number,
	foods: Food[],
	excludeSlugs: string[] = [],
	randomize = false,
): MealState {
	const kind: MealState["kind"] = index < mainCount ? "main" : "snack";
	const groups = [...ALL_GROUPS];
	const target = scaleTargets(targets, ratioPercent);
	const rows = planMeal({ target, groups, foods, excludeSlugs, randomize });
	return {
		id: crypto.randomUUID(),
		kind,
		groups,
		rows,
		recipe: null,
	};
}

export function createPlan(
	targets: PlannerTargets,
	meta: Meta,
	foods: Food[],
	mainCount = meta.mealPlan.defaultMeals,
	snackCount = meta.mealPlan.defaultSnacks,
	pendingFoodSlug?: string | null,
	pendingMealIndex?: number | null,
): PlannerState {
	const count = mainCount + snackCount;
	const ratios = equalRatios(count);
	const used = new Set<string>();
	const meals = ratios.map((ratio, index) => {
		const meal = createMeal(index, mainCount, targets, ratio, foods, [...used]);
		for (const row of meal.rows) {
			used.add(row.foodSlug);
		}
		return meal;
	});
	if (pendingFoodSlug && foods.some((food) => food.slug === pendingFoodSlug)) {
		const preferred =
			pendingMealIndex !== null && pendingMealIndex !== undefined
				? meals[pendingMealIndex]
				: undefined;
		const targetMeal = preferred ?? meals.find((meal) => meal.kind === "main");
		if (targetMeal && !targetMeal.rows.some((row) => row.foodSlug === pendingFoodSlug)) {
			targetMeal.rows = [...targetMeal.rows, { foodSlug: pendingFoodSlug, servings: 1 }];
		}
	}
	return { targets, mainCount, snackCount, ratios, meals };
}

export function resizeMeals(
	state: PlannerState,
	mainCount: number,
	snackCount: number,
	foods: Food[],
): PlannerState {
	const total = mainCount + snackCount;
	const ratios = equalRatios(total);
	const existingMains = state.meals.filter((meal) => meal.kind === "main");
	const existingSnacks = state.meals.filter((meal) => meal.kind === "snack");
	const used = new Set<string>();
	for (const meal of [...existingMains, ...existingSnacks]) {
		for (const row of meal.rows) {
			used.add(row.foodSlug);
		}
	}
	const meals: MealState[] = [];
	for (let index = 0; index < mainCount; index += 1) {
		const existing = existingMains[index];
		if (existing) {
			meals.push(existing);
			continue;
		}
		const meal = createMeal(index, mainCount, state.targets, ratios[index] ?? 0, foods, [...used]);
		for (const row of meal.rows) {
			used.add(row.foodSlug);
		}
		meals.push(meal);
	}
	for (let index = 0; index < snackCount; index += 1) {
		const existing = existingSnacks[index];
		if (existing) {
			meals.push(existing);
			continue;
		}
		const meal = createMeal(
			mainCount + index,
			mainCount,
			state.targets,
			ratios[mainCount + index] ?? 0,
			foods,
			[...used],
		);
		for (const row of meal.rows) {
			used.add(row.foodSlug);
		}
		meals.push(meal);
	}
	return { ...state, mainCount, snackCount, ratios, meals };
}

export function regenerateMeals(state: PlannerState, foods: Food[]): PlannerState {
	const ratios = equalRatios(state.meals.length);
	const used = new Set<string>();
	const meals = ratios.map((ratio, index) => {
		const meal = createMeal(index, state.mainCount, state.targets, ratio, foods, [...used], true);
		for (const row of meal.rows) {
			used.add(row.foodSlug);
		}
		return meal;
	});
	return { ...state, ratios, meals };
}

export function applyFoodSelection(state: PlannerState, selectedFoods: Food[]): PlannerState {
	if (selectedFoods.length === 0) {
		return state;
	}
	const mealTargets = state.ratios.map((ratio) => scaleTargets(state.targets, ratio));
	const allocations = allocateFoodsToMeals({ mealTargets, foods: selectedFoods });
	return {
		...state,
		meals: state.meals.map((meal, index) => ({
			...meal,
			groups: [...ALL_GROUPS],
			rows: allocations[index] ?? [],
			recipe: null,
		})),
	};
}

export function applyRecipeSelection(state: PlannerState, selectedRecipes: Recipe[]): PlannerState {
	if (selectedRecipes.length === 0) {
		return state;
	}
	const usedCounts = new Map<string, number>();
	const order = new Map(selectedRecipes.map((recipe, index) => [recipe.slug, index]));
	return {
		...state,
		meals: state.meals.map((meal, index) => {
			const compatible = selectedRecipes.filter((recipe) =>
				meal.kind === "snack" ? recipe.mealKind === "snack" : recipe.mealKind !== "snack",
			);
			const pool = compatible.length > 0 ? compatible : selectedRecipes;
			let best: Recipe | undefined;
			for (const candidate of pool) {
				const candidateCount = usedCounts.get(candidate.slug) ?? 0;
				const bestCount = best ? (usedCounts.get(best.slug) ?? 0) : Number.POSITIVE_INFINITY;
				const candidateOrder = order.get(candidate.slug) ?? 0;
				const bestOrder = best ? (order.get(best.slug) ?? 0) : Number.POSITIVE_INFINITY;
				if (
					!best ||
					candidateCount < bestCount ||
					(candidateCount === bestCount && candidateOrder < bestOrder)
				) {
					best = candidate;
				}
			}
			if (!best) {
				return { ...meal, groups: [...ALL_GROUPS], rows: [], recipe: null };
			}
			usedCounts.set(best.slug, (usedCounts.get(best.slug) ?? 0) + 1);
			const target = scaleTargets(state.targets, state.ratios[index] ?? 0);
			return {
				...meal,
				groups: [...ALL_GROUPS],
				rows: [],
				recipe: { slug: best.slug, multiplier: suggestRecipeMultiplier(best, target) },
			};
		}),
	};
}

export function updateMeal(
	state: PlannerState,
	index: number,
	updater: (meal: MealState) => MealState,
): PlannerState {
	return {
		...state,
		meals: state.meals.map((meal, mealIndex) => (mealIndex === index ? updater(meal) : meal)),
	};
}

export function mealTarget(state: PlannerState, index: number): MacroTargets {
	return scaleTargets(state.targets, state.ratios[index] ?? 0);
}

export function mealNutritionFor(meal: MealState, foods: Food[], recipes: Recipe[]): Nutrition {
	const total = mealNutrition(meal.rows, foods);
	if (meal.recipe) {
		const reference = meal.recipe;
		const recipe = recipes.find((candidate) => candidate.slug === reference.slug);
		if (recipe) {
			const part = scaleNutrition(recipe.perServing, reference.multiplier);
			total.kcal += part.kcal;
			total.protein += part.protein;
			total.carbs += part.carbs;
			total.fat += part.fat;
		}
	}
	return total;
}

export function dayNutrition(meals: MealState[], foods: Food[], recipes: Recipe[]): Nutrition {
	const total: Nutrition = { kcal: 0, protein: 0, carbs: 0, fat: 0 };
	for (const meal of meals) {
		const part = mealNutritionFor(meal, foods, recipes);
		total.kcal += part.kcal;
		total.protein += part.protein;
		total.carbs += part.carbs;
		total.fat += part.fat;
	}
	return total;
}

export function usedFoods(meals: MealState[], foods: Food[]): Food[] {
	const bySlug = new Map(foods.map((food) => [food.slug, food]));
	const slugs = new Set<string>();
	for (const meal of meals) {
		for (const row of meal.rows) {
			slugs.add(row.foodSlug);
		}
	}
	return [...slugs]
		.map((slug) => bySlug.get(slug))
		.filter((food): food is Food => food !== undefined)
		.sort((a, b) => a.nameVi.localeCompare(b.nameVi));
}

export function usedRecipes(meals: MealState[], recipes: Recipe[]): Recipe[] {
	const slugs = new Set<string>();
	for (const meal of meals) {
		if (meal.recipe) {
			slugs.add(meal.recipe.slug);
		}
	}
	return recipes.filter((recipe) => slugs.has(recipe.slug));
}

export function usedFoodSlugs(meals: MealState[]): string[] {
	const slugs = new Set<string>();
	for (const meal of meals) {
		for (const row of meal.rows) {
			slugs.add(row.foodSlug);
		}
	}
	return [...slugs];
}

export function clampServings(value: number, group?: FoodGroup): number {
	const step = group ? servingStepForGroup(group) : SERVING_STEP;
	const stepped = Math.round(value / step) * step;
	const clamped = Math.min(MAX_SERVINGS, Math.max(step, stepped));
	return Math.round(clamped * 10) / 10;
}

export function clampMultiplier(value: number): number {
	const stepped = Math.round(value / MULTIPLIER_STEP) * MULTIPLIER_STEP;
	return Math.min(MULTIPLIER_MAX, Math.max(MULTIPLIER_MIN, stepped));
}

export function mealCoversGroup(
	meal: MealState,
	group: FoodGroup,
	foodsBySlug: Map<string, Food>,
): boolean {
	if (meal.recipe) {
		return true;
	}
	return meal.rows.some((row) => foodsBySlug.get(row.foodSlug)?.group === group);
}

export function targetsToForm(targets: PlannerTargets): TargetsFormState {
	return {
		kcal: String(Math.round(targets.kcal)),
		protein: String(Math.round(targets.protein)),
		carbs: String(Math.round(targets.carbs)),
		fat: String(Math.round(targets.fat)),
		goal: targets.goal,
		pace: targets.pace,
	};
}

function rangeMessage(t: Dict, min: number, max: number): string {
	return `${t.common.outOfRange} (${min}–${max})`;
}

export function parseTargetsForm(
	form: TargetsFormState,
	meta: Meta,
	t: Dict,
): { errors: TargetsFormErrors; targets?: PlannerTargets } {
	const errors: TargetsFormErrors = {};
	const limits = meta.limits;

	const kcal = parseNumber(form.kcal);
	if (kcal === null) {
		errors.kcal = t.common.invalidNumber;
	} else if (kcal < limits.targetKcalMin || kcal > limits.targetKcalMax) {
		errors.kcal = rangeMessage(t, limits.targetKcalMin, limits.targetKcalMax);
	}

	const macros = [
		["protein", form.protein],
		["carbs", form.carbs],
		["fat", form.fat],
	] as const;
	const values: Partial<Record<(typeof macros)[number][0], number>> = {};
	for (const [key, value] of macros) {
		const parsed = parseNumber(value);
		if (parsed === null) {
			errors[key] = t.common.invalidNumber;
		} else if (parsed < 0 || parsed > limits.macroMaxG) {
			errors[key] = rangeMessage(t, 0, limits.macroMaxG);
		} else {
			values[key] = parsed;
		}
	}

	if (
		Object.keys(errors).length > 0 ||
		kcal === null ||
		values.protein === undefined ||
		values.carbs === undefined ||
		values.fat === undefined
	) {
		return { errors };
	}

	return {
		errors,
		targets: {
			kcal,
			protein: values.protein,
			carbs: values.carbs,
			fat: values.fat,
			goal: form.goal,
			pace: form.pace,
		},
	};
}
