import { createApiRouter, listFoods, listRecipes, renderRobots, renderSitemap } from "@calcal/api";
import type { SitemapEntry } from "@calcal/api";
import { Hono } from "hono";

const app = new Hono<{ Bindings: Env }>();
app.route("/api/v1", createApiRouter());

app.get("/sitemap.xml", async (c) => {
	const origin = new URL(c.req.url).origin;
	const [foods, recipes] = await Promise.all([listFoods(c.env.DB), listRecipes(c.env.DB)]);
	const entries: SitemapEntry[] = [
		{ loc: `${origin}/`, changefreq: "monthly", priority: 1 },
		{ loc: `${origin}/an/`, changefreq: "monthly", priority: 0.9 },
		{ loc: `${origin}/tra-cuu/`, changefreq: "weekly", priority: 0.9 },
		...foods.map((food) => ({
			loc: `${origin}/tra-cuu/thuc-pham/${food.slug}`,
			changefreq: "monthly" as const,
			priority: 0.8,
		})),
		...recipes.map((recipe) => ({
			loc: `${origin}/tra-cuu/mon-an/${recipe.slug}`,
			changefreq: "monthly" as const,
			priority: 0.8,
		})),
	];
	return c.body(renderSitemap(entries), 200, {
		"Content-Type": "application/xml; charset=UTF-8",
		"Cache-Control": "public, max-age=3600",
	});
});

app.get("/robots.txt", (c) => {
	const origin = new URL(c.req.url).origin;
	return c.body(renderRobots([`${origin}/sitemap.xml`]), 200, {
		"Content-Type": "text/plain; charset=UTF-8",
		"Cache-Control": "public, max-age=3600",
	});
});

export default app;
