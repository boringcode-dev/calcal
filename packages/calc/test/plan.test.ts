import { describe, expect, it, vi } from "vitest";
import {
	allocateFoodsToMeals,
	fillNextMeal,
	mealNutrition,
	planMeal,
	scaleNutrition,
	servingStepForGroup,
	similarFoods,
	splitBudget,
	suggestRecipeMultiplier,
	suggestRecipes,
} from "../src/plan";
import type { Food, MacroTargets, Recipe } from "../src/types";

function food(partial: Partial<Food> & Pick<Food, "slug" | "group">): Food {
	return {
		id: 1,
		nameVi: partial.slug,
		nameEn: null,
		category: "mixed",
		kcal: 100,
		protein: 10,
		carbs: 10,
		fat: 5,
		servingG: 100,
		servingLabelVi: null,
		servingLabelEn: null,
		sourceCode: "TEST",
		sourceUrl: "https://example.com",
		...partial,
	};
}

const chicken = food({
	slug: "uc-ga",
	group: "protein",
	category: "protein",
	kcal: 165,
	protein: 31,
	carbs: 0,
	fat: 3.6,
});
const beef = food({
	slug: "thit-bo",
	group: "protein",
	category: "protein",
	kcal: 250,
	protein: 26,
	carbs: 0,
	fat: 15,
	servingG: 100,
});
const rice = food({
	slug: "com",
	group: "carb",
	category: "carb",
	kcal: 344,
	protein: 7.9,
	carbs: 75.9,
	fat: 1,
});
const sweetPotato = food({
	slug: "khoai-lang",
	group: "carb",
	category: "carb",
	kcal: 86,
	protein: 1.6,
	carbs: 20.1,
	fat: 0.1,
});
const peanut = food({
	slug: "dau-phong",
	group: "fat",
	category: "fat",
	kcal: 567,
	protein: 25.8,
	carbs: 16.1,
	fat: 49.2,
	servingG: 30,
});
const oil = food({
	slug: "dau-an",
	group: "fat",
	category: "fat",
	kcal: 884,
	protein: 0,
	carbs: 0,
	fat: 100,
	servingG: 5,
});
const spinach = food({
	slug: "rau-muong",
	group: "vegetable",
	category: "mixed",
	kcal: 23,
	protein: 2.6,
	carbs: 3.6,
	fat: 0.3,
});
const tofu = food({
	slug: "dau-phu",
	group: "protein",
	category: "protein",
	kcal: 76,
	protein: 8.1,
	carbs: 1.9,
	fat: 4.8,
});

const foods = [chicken, beef, rice, sweetPotato, peanut, oil, spinach, tofu];

const mealTarget: MacroTargets = { kcal: 600, protein: 40, carbs: 70, fat: 20 };
const groups = ["protein", "carb", "fat", "vegetable"] as const;

describe("splitBudget", () => {
	it("splits the daily budget by ratio", () => {
		const parts = splitBudget({ kcal: 2000, protein: 140, carbs: 200, fat: 60 }, [0.4, 0.4, 0.2]);
		expect(parts).toHaveLength(3);
		expect(parts[0]?.kcal).toBeCloseTo(800, 6);
		expect(parts[2]?.protein).toBeCloseTo(28, 6);
		const total = parts.reduce((sum, part) => sum + part.kcal, 0);
		expect(total).toBeCloseTo(2000, 6);
	});

	it("rejects ratios that do not total 100%", () => {
		expect(() =>
			splitBudget({ kcal: 2000, protein: 140, carbs: 200, fat: 60 }, [0.5, 0.4]),
		).toThrow(RangeError);
	});

	it("rejects an empty ratio list", () => {
		expect(() => splitBudget({ kcal: 2000, protein: 140, carbs: 200, fat: 60 }, [])).toThrow(
			RangeError,
		);
	});
});

describe("planMeal", () => {
	it("covers every selected group with a food", () => {
		const rows = planMeal({ target: mealTarget, groups: [...groups], foods });
		const chosen = rows.map((row) => foods.find((item) => item.slug === row.foodSlug));
		for (const group of groups) {
			expect(chosen.some((item) => item?.group === group)).toBe(true);
		}
	});

	it("uses 0.5 steps for non-fat foods and 0.1 steps for fat foods", () => {
		const rows = planMeal({ target: mealTarget, groups: [...groups], foods });
		for (const row of rows) {
			const item = foods.find((entry) => entry.slug === row.foodSlug);
			const step = item?.group === "fat" ? 0.1 : 0.5;
			expect(row.servings).toBeGreaterThanOrEqual(step);
			expect(Math.abs(row.servings / step - Math.round(row.servings / step))).toBeLessThan(1e-9);
		}
	});

	it("gets within 20% of the meal calorie target", () => {
		const rows = planMeal({ target: mealTarget, groups: [...groups], foods });
		const actual = mealNutrition(rows, foods);
		expect(Math.abs(actual.kcal - mealTarget.kcal)).toBeLessThanOrEqual(mealTarget.kcal * 0.2);
	});

	it("never suggests pure oils automatically", () => {
		const rows = planMeal({ target: mealTarget, groups: [...groups], foods });
		expect(rows.some((row) => row.foodSlug === oil.slug)).toBe(false);
	});

	it("is deterministic", () => {
		const first = planMeal({ target: mealTarget, groups: [...groups], foods });
		const second = planMeal({ target: mealTarget, groups: [...groups], foods });
		expect(second).toEqual(first);
	});

	it("only includes selected groups", () => {
		const rows = planMeal({ target: mealTarget, groups: ["protein"], foods });
		expect(rows).toHaveLength(1);
		expect(rows[0]?.foodSlug).toBe(chicken.slug);
	});

	it("respects exclusions", () => {
		const rows = planMeal({
			target: mealTarget,
			groups: ["protein"],
			foods,
			excludeSlugs: [chicken.slug],
		});
		expect(rows).toHaveLength(1);
		expect(rows[0]?.foodSlug).toBe(tofu.slug);
	});

	it("returns no rows when no candidate matches a selected group", () => {
		const rows = planMeal({
			target: mealTarget,
			groups: ["vegetable"],
			foods: [chicken],
		});
		expect(rows).toEqual([]);
	});

	it("returns no rows for a zero-calorie target", () => {
		const rows = planMeal({
			target: { kcal: 0, protein: 0, carbs: 0, fat: 0 },
			groups: [...groups],
			foods,
		});
		expect(rows).toEqual([]);
	});

	it("picks the most nutrient-dense food per calorie for a group", () => {
		const rows = planMeal({ target: mealTarget, groups: ["protein"], foods });
		expect(rows[0]?.foodSlug).toBe(chicken.slug);
	});
});

describe("planMeal randomize", () => {
	it("varies candidate selection when randomize is true", () => {
		const spy = vi.spyOn(Math, "random").mockReturnValue(0.99);
		try {
			const deterministic = planMeal({
				target: mealTarget,
				groups: ["protein"],
				foods,
			});
			const randomized = planMeal({
				target: mealTarget,
				groups: ["protein"],
				foods,
				randomize: true,
			});
			expect(deterministic[0]?.foodSlug).toBe(chicken.slug);
			expect(randomized[0]?.foodSlug).toBe(beef.slug);
		} finally {
			spy.mockRestore();
		}
	});
});

describe("servingStepForGroup", () => {
	it("uses 0.1 steps for fat and 0.5 for other groups", () => {
		expect(servingStepForGroup("fat")).toBe(0.1);
		expect(servingStepForGroup("protein")).toBe(0.5);
		expect(servingStepForGroup("carb")).toBe(0.5);
		expect(servingStepForGroup("vegetable")).toBe(0.5);
	});
});

describe("allocateFoodsToMeals", () => {
	const mealTargets = [mealTarget, mealTarget, mealTarget, mealTarget];

	it("assigns every selected food across the meals", () => {
		const selected = [beef, chicken, rice, peanut, spinach];
		const meals = allocateFoodsToMeals({ mealTargets, foods: selected });
		expect(meals).toHaveLength(4);
		for (const rows of meals) {
			expect(rows.length).toBeGreaterThan(0);
		}
		const used = new Set(meals.flat().map((row) => row.foodSlug));
		for (const item of selected) {
			expect(used.has(item.slug)).toBe(true);
		}
	});

	it("uses 0.1-step servings for fat foods", () => {
		const meals = allocateFoodsToMeals({ mealTargets, foods: [chicken, rice, peanut] });
		const fatRows = meals.flat().filter((row) => row.foodSlug === peanut.slug);
		expect(fatRows.length).toBeGreaterThan(0);
		for (const row of fatRows) {
			expect(row.servings).toBeGreaterThanOrEqual(0.1);
			expect(Math.abs(row.servings * 10 - Math.round(row.servings * 10))).toBeLessThan(1e-9);
		}
	});

	it("does not duplicate a food within one meal", () => {
		const meals = allocateFoodsToMeals({
			mealTargets: [mealTarget, mealTarget],
			foods: [beef, chicken, rice],
		});
		for (const rows of meals) {
			const slugs = rows.map((row) => row.foodSlug);
			expect(new Set(slugs).size).toBe(slugs.length);
		}
	});

	it("is deterministic", () => {
		const first = allocateFoodsToMeals({ mealTargets, foods: [beef, rice, peanut] });
		const second = allocateFoodsToMeals({ mealTargets, foods: [beef, rice, peanut] });
		expect(second).toEqual(first);
	});

	it("returns no meals for an empty target list", () => {
		expect(allocateFoodsToMeals({ mealTargets: [], foods })).toEqual([]);
	});
});

describe("mealNutrition", () => {
	it("sums per-serving nutrition at 0.5 steps", () => {
		const riceRow = { foodSlug: rice.slug, servings: 1.5 };
		const actual = mealNutrition([riceRow], foods);
		expect(actual.kcal).toBeCloseTo(516, 5);
		expect(actual.protein).toBeCloseTo(11.85, 5);
	});

	it("uses the serving weight when provided", () => {
		const actual = mealNutrition([{ foodSlug: peanut.slug, servings: 1 }], foods);
		expect(actual.kcal).toBeCloseTo(170.1, 5);
		expect(actual.fat).toBeCloseTo(14.76, 5);
	});

	it("ignores unknown slugs", () => {
		const actual = mealNutrition([{ foodSlug: "missing", servings: 2 }], foods);
		expect(actual).toEqual({ kcal: 0, protein: 0, carbs: 0, fat: 0 });
	});
});

describe("similarFoods", () => {
	it("ranks the closest per-100 g macro profile", () => {
		const turkey = food({
			slug: "ga-tay",
			group: "protein",
			category: "protein",
			kcal: 170,
			protein: 30,
			carbs: 0,
			fat: 4,
		});
		const results = similarFoods(chicken, [...foods, turkey]);
		expect(results.map((item) => item.slug).slice(0, 3)).toEqual([
			turkey.slug,
			beef.slug,
			tofu.slug,
		]);
	});

	it("excludes the source food and respects the limit", () => {
		const results = similarFoods(chicken, foods, 2);
		expect(results).toHaveLength(2);
		expect(results.some((item) => item.slug === chicken.slug)).toBe(false);
	});
});

describe("fillNextMeal", () => {
	it("fills the next meal with foods not already used", () => {
		const rows = fillNextMeal({
			target: mealTarget,
			groups: ["protein", "carb"],
			foods,
			excludeSlugs: [chicken.slug, rice.slug],
		});
		const slugs = rows.map((row) => row.foodSlug);
		expect(slugs).not.toContain(chicken.slug);
		expect(slugs).not.toContain(rice.slug);
		expect(slugs).toContain(tofu.slug);
		expect(slugs).toContain(sweetPotato.slug);
	});
});

describe("suggestRecipes", () => {
	const recipe = (
		slug: string,
		mealKind: Recipe["mealKind"],
		perServing: Recipe["perServing"],
	): Recipe => ({
		id: 1,
		slug,
		nameVi: slug,
		nameEn: null,
		mealKind,
		servings: 2,
		stepsVi: "Bước",
		stepsEn: "Step",
		sourceCode: "TEST",
		sourceUrl: "https://example.com",
		ingredients: [],
		perServing,
		total: perServing,
	});

	it("ranks matching meal kinds ahead of slightly closer other kinds", () => {
		const perfect = recipe("a", "main", { kcal: 600, protein: 40, carbs: 70, fat: 20 });
		const wrongKind = recipe("b", "breakfast", {
			kcal: 600,
			protein: 40,
			carbs: 70,
			fat: 20,
		});
		const close = recipe("c", "main", { kcal: 640, protein: 42, carbs: 72, fat: 22 });
		const results = suggestRecipes({
			target: mealTarget,
			recipes: [wrongKind, close, perfect],
			mealKind: "main",
		});
		expect(results.map((item) => item.slug)).toEqual(["a", "c", "b"]);
	});

	it("respects the limit", () => {
		const results = suggestRecipes({
			target: mealTarget,
			recipes: [
				recipe("a", "main", mealTarget),
				recipe("b", "main", mealTarget),
				recipe("c", "main", mealTarget),
				recipe("d", "main", mealTarget),
			],
			mealKind: "main",
			limit: 2,
		});
		expect(results).toHaveLength(2);
	});

	it("suggests the closest serving multiplier", () => {
		const half = recipe("half", "main", {
			kcal: mealTarget.kcal / 2,
			protein: mealTarget.protein / 2,
			carbs: mealTarget.carbs / 2,
			fat: mealTarget.fat / 2,
		});
		expect(suggestRecipeMultiplier(half, mealTarget)).toBe(2);
	});
});

describe("scaleNutrition", () => {
	it("multiplies every macro", () => {
		const scaled = scaleNutrition({ kcal: 600, protein: 40, carbs: 70, fat: 20 }, 1.5);
		expect(scaled).toEqual({ kcal: 900, protein: 60, carbs: 105, fat: 30 });
	});
});
