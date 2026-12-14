import { env } from "cloudflare:workers";
import { applyD1Migrations } from "cloudflare:test";
import { beforeAll, describe, expect, it } from "vitest";
import { listFoods, listRecipes } from "../src/db";

interface TestMigration {
	name: string;
	queries: string[];
}

beforeAll(async () => {
	const migrations = (env as unknown as { TEST_MIGRATIONS: TestMigration[] }).TEST_MIGRATIONS;
	await applyD1Migrations(env.DB, migrations);
});

describe("seed data", () => {
	it("contains at least 40 foods", async () => {
		const foods = await listFoods(env.DB);
		expect(foods.length).toBeGreaterThanOrEqual(40);
	});

	it("covers every food group with enough options", async () => {
		const foods = await listFoods(env.DB);
		const counts = new Map<string, number>();
		for (const food of foods) {
			counts.set(food.group, (counts.get(food.group) ?? 0) + 1);
		}
		expect(counts.get("protein") ?? 0).toBeGreaterThanOrEqual(10);
		expect(counts.get("carb") ?? 0).toBeGreaterThanOrEqual(10);
		expect(counts.get("fat") ?? 0).toBeGreaterThanOrEqual(5);
		expect(counts.get("vegetable") ?? 0).toBeGreaterThanOrEqual(10);
	});

	it("cites every food row with a code and an HTTPS URL", async () => {
		const foods = await listFoods(env.DB);
		for (const food of foods) {
			expect(food.sourceCode.length).toBeGreaterThan(0);
			expect(food.sourceUrl.startsWith("https://")).toBe(true);
			expect(food.sourceCode).toMatch(/^(NIN-2017-|USDA-SR-)/);
		}
	});

	it("contains at least 10 recipes with cited ingredients", async () => {
		const recipes = await listRecipes(env.DB);
		expect(recipes.length).toBeGreaterThanOrEqual(10);
		for (const recipe of recipes) {
			expect(recipe.ingredients.length).toBeGreaterThan(0);
			expect(recipe.sourceCode.length).toBeGreaterThan(0);
			expect(recipe.sourceUrl.startsWith("https://")).toBe(true);
			for (const ingredient of recipe.ingredients) {
				expect(ingredient.sourceCode.length).toBeGreaterThan(0);
				expect(ingredient.grams).toBeGreaterThan(0);
			}
		}
	});

	it("computes recipe totals from ingredients and servings", async () => {
		const recipes = await listRecipes(env.DB);
		for (const recipe of recipes) {
			expect(recipe.total.kcal).toBeGreaterThan(0);
			expect(recipe.perServing.kcal).toBeCloseTo(recipe.total.kcal / recipe.servings, 6);
			expect(recipe.perServing.protein).toBeCloseTo(recipe.total.protein / recipe.servings, 6);
			expect(recipe.perServing.carbs).toBeCloseTo(recipe.total.carbs / recipe.servings, 6);
			expect(recipe.perServing.fat).toBeCloseTo(recipe.total.fat / recipe.servings, 6);
		}
	});
});
