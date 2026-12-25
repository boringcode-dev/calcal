import { env } from "cloudflare:workers";
import { beforeAll, describe, expect, it } from "vitest";
import { createApiRouter } from "../src/router";
import type {
	Food,
	FoodListResponse,
	Meta,
	ProblemDetails,
	Recipe,
	RecipeListResponse,
} from "../src/types";
import { insertFixtures } from "./fixtures";

const app = createApiRouter();

beforeAll(async () => {
	await insertFixtures();
});

async function get(path: string): Promise<Response> {
	return await app.request(path, { headers: { Accept: "application/json" } }, env);
}

describe("GET /meta", () => {
	it("returns constants with an hour of caching", async () => {
		const response = await get("/meta");
		expect(response.status).toBe(200);
		expect(response.headers.get("Cache-Control")).toBe("public, max-age=3600");
		const body = await response.json<Meta>();
		expect(body.activityFactors).toHaveLength(5);
		expect(body.energy.kcalPerKgFat).toBe(7700);
		expect(body.macroRanges.proteinGPerKg.lose).toBe(2.2);
		expect(body.macroRanges.proteinGPerKg.recomp).toBe(2.2);
		expect(body.macroRanges.proteinGPerKg.muscle).toBe(2.0);
	});
});

describe("GET /foods", () => {
	it("lists every food ordered by Vietnamese name", async () => {
		const response = await get("/foods");
		expect(response.status).toBe(200);
		expect(response.headers.get("Cache-Control")).toBe("public, max-age=300");
		const body = await response.json<FoodListResponse>();
		expect(body.foods).toHaveLength(6);
		expect(body.foods[0]?.nameVi).toBe("Cơm trắng");
	});

	it("filters by category", async () => {
		const response = await get("/foods?category=protein");
		const body = await response.json<FoodListResponse>();
		expect(body.foods.map((food: Food) => food.slug).sort()).toEqual(["dau-phu", "uc-ga"]);
	});

	it("searches diacritic- and case-insensitively across VI and EN names", async () => {
		const folded = await (await get("/foods?q=pho")).json<FoodListResponse>();
		expect(folded.foods.map((food) => food.slug)).toEqual(["pho-tuoi"]);

		const uppercase = await (await get("/foods?q=PH%E1%BB%9E")).json<FoodListResponse>();
		expect(uppercase.foods.map((food) => food.slug)).toEqual(["pho-tuoi"]);

		const english = await (await get("/foods?q=water%20spinach")).json<FoodListResponse>();
		expect(english.foods.map((food) => food.slug)).toEqual(["rau-muong"]);
	});

	it("rejects an unknown category", async () => {
		const response = await get("/foods?category=meat");
		expect(response.status).toBe(400);
		expect(response.headers.get("Content-Type")).toContain("application/problem+json");
		const problem = await response.json<ProblemDetails>();
		expect(problem.status).toBe(400);
		expect(problem.type).toBe("about:blank");
		expect(problem.detail).toContain("category");
	});

	it("rejects a query longer than 80 characters", async () => {
		const response = await get(`/foods?q=${"a".repeat(81)}`);
		expect(response.status).toBe(400);
	});
});

describe("GET /foods/:slug", () => {
	it("returns one food with camelCase fields", async () => {
		const response = await get("/foods/uc-ga");
		expect(response.status).toBe(200);
		const food = await response.json<Food>();
		expect(food.slug).toBe("uc-ga");
		expect(food.nameVi).toBe("Ức gà");
		expect(food.group).toBe("protein");
		expect(food.sourceCode).toBe("USDA-SR-171077");
		expect(food.sourceUrl.startsWith("https://")).toBe(true);
	});

	it("returns a problem document for an unknown slug", async () => {
		const response = await get("/foods/khong-ton-tai");
		expect(response.status).toBe(404);
		const problem = await response.json<ProblemDetails>();
		expect(problem.status).toBe(404);
		expect(problem.title).toBe("Not Found");
	});
});

describe("GET /recipes", () => {
	it("lists recipes with per-serving nutrition computed from ingredients", async () => {
		const response = await get("/recipes");
		expect(response.status).toBe(200);
		expect(response.headers.get("Cache-Control")).toBe("public, max-age=300");
		const body = await response.json<RecipeListResponse>();
		expect(body.recipes).toHaveLength(3);

		const pho = body.recipes.find((recipe: Recipe) => recipe.slug === "pho-bo");
		expect(pho).toBeDefined();
		expect(pho?.servings).toBe(2);
		expect(pho?.ingredients).toHaveLength(3);
		expect(pho?.total.kcal).toBeCloseTo(836.4, 3);
		expect(pho?.perServing.kcal).toBeCloseTo(418.2, 3);
		expect(pho?.perServing.protein).toBeCloseTo(29.93, 3);
	});

	it("filters by meal kind", async () => {
		const body = await (await get("/recipes?kind=main")).json<RecipeListResponse>();
		expect(body.recipes.map((recipe) => recipe.slug)).toEqual(["pho-bo"]);
	});

	it("searches recipes without diacritics", async () => {
		const body = await (await get("/recipes?q=chao")).json<RecipeListResponse>();
		expect(body.recipes.map((recipe) => recipe.slug)).toEqual(["chao-ga"]);
	});

	it("rejects an unknown meal kind", async () => {
		const response = await get("/recipes?kind=dessert");
		expect(response.status).toBe(400);
	});
});

describe("GET /recipes/:slug", () => {
	it("returns ingredients, steps and computed nutrition", async () => {
		const response = await get("/recipes/pho-bo");
		expect(response.status).toBe(200);
		const recipe = await response.json<Recipe>();
		expect(recipe.nameVi).toBe("Phở bò");
		expect(recipe.mealKind).toBe("main");
		expect(recipe.ingredients[0]?.grams).toBe(300);
		expect(recipe.stepsVi.length).toBeGreaterThan(10);
		expect(recipe.perServing.carbs).toBeCloseTo(36.76, 3);
	});

	it("returns 404 for an unknown recipe", async () => {
		const response = await get("/recipes/khong-ton-tai");
		expect(response.status).toBe(404);
	});
});

describe("router errors", () => {
	it("returns RFC 7807 for unknown routes", async () => {
		const response = await get("/nope");
		expect(response.status).toBe(404);
		expect(response.headers.get("Content-Type")).toContain("application/problem+json");
	});
});
