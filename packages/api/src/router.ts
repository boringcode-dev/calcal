import { Hono } from "hono";
import type { Context } from "hono";
import { getFood, getRecipe, listFoods, listRecipes } from "./db";
import { problem } from "./errors";
import { META } from "./meta";
import type { FoodCategory, MealKind } from "./types";

export interface ApiBindings {
	DB: D1Database;
}

type ApiContext = Context<{ Bindings: ApiBindings }>;

const CATEGORIES: readonly FoodCategory[] = ["protein", "carb", "fat", "mixed"];
const MEAL_KINDS: readonly MealKind[] = ["breakfast", "main", "snack"];

function readQuery(
	c: ApiContext,
): { ok: true; value: string | undefined } | { ok: false; response: Response } {
	const raw = c.req.query("q");
	if (raw === undefined) {
		return { ok: true, value: undefined };
	}
	if (raw.length > META.limits.queryMax) {
		return {
			ok: false,
			response: problem(c, 400, `q must be at most ${META.limits.queryMax} characters`),
		};
	}
	const trimmed = raw.trim();
	return { ok: true, value: trimmed === "" ? undefined : trimmed };
}

export function createApiRouter(): Hono<{ Bindings: ApiBindings }> {
	const app = new Hono<{ Bindings: ApiBindings }>();

	app.use("*", async (c, next) => {
		await next();
		c.header("X-Content-Type-Options", "nosniff");
		c.header("Referrer-Policy", "strict-origin-when-cross-origin");
	});

	app.get("/meta", (c) => {
		c.header("Cache-Control", "public, max-age=3600");
		return c.json(META);
	});

	app.get("/foods", async (c) => {
		const category = c.req.query("category");
		if (category !== undefined && !CATEGORIES.includes(category as FoodCategory)) {
			return problem(c, 400, "category must be one of protein, carb, fat, mixed");
		}
		const query = readQuery(c);
		if (!query.ok) {
			return query.response;
		}
		const foods = await listFoods(c.env.DB, {
			category: category as FoodCategory | undefined,
			q: query.value,
		});
		c.header("Cache-Control", "public, max-age=300");
		return c.json({ foods });
	});

	app.get("/foods/:slug", async (c) => {
		const food = await getFood(c.env.DB, c.req.param("slug"));
		if (!food) {
			return problem(c, 404, "Food not found");
		}
		c.header("Cache-Control", "public, max-age=300");
		return c.json(food);
	});

	app.get("/recipes", async (c) => {
		const kind = c.req.query("kind");
		if (kind !== undefined && !MEAL_KINDS.includes(kind as MealKind)) {
			return problem(c, 400, "kind must be one of breakfast, main, snack");
		}
		const query = readQuery(c);
		if (!query.ok) {
			return query.response;
		}
		const recipes = await listRecipes(c.env.DB, {
			kind: kind as MealKind | undefined,
			q: query.value,
		});
		c.header("Cache-Control", "public, max-age=300");
		return c.json({ recipes });
	});

	app.get("/recipes/:slug", async (c) => {
		const recipe = await getRecipe(c.env.DB, c.req.param("slug"));
		if (!recipe) {
			return problem(c, 404, "Recipe not found");
		}
		c.header("Cache-Control", "public, max-age=300");
		return c.json(recipe);
	});

	app.notFound((c) => problem(c, 404, "Route not found"));
	app.onError((error) => {
		console.error(error);
		return new Response(
			JSON.stringify({
				type: "about:blank",
				title: "Internal Server Error",
				status: 500,
				detail: "Unexpected server error",
			}),
			{
				status: 500,
				headers: {
					"Content-Type": "application/problem+json; charset=UTF-8",
					"Cache-Control": "no-store",
				},
			},
		);
	});

	return app;
}
