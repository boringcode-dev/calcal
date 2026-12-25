import { createApiRouter, listFoods, listRecipes, renderRobots, renderSitemap } from "@calcal/api";
import type { SitemapEntry } from "@calcal/api";
import { Hono } from "hono";

const app = new Hono<{ Bindings: Env }>();

app.get("/api/version", (c) => {
	c.header("Cache-Control", "no-store");
	return c.json({ version: c.env.APP_VERSION ?? "dev" });
});

app.route("/api/v1", createApiRouter());
app.route("/plan/api/v1", createApiRouter());
app.route("/lookup/api/v1", createApiRouter());

app.get("/sitemap.xml", async (c) => {
	const origin = new URL(c.req.url).origin;
	const [foods, recipes] = await Promise.all([listFoods(c.env.DB), listRecipes(c.env.DB)]);
	const entries: SitemapEntry[] = [
		{ loc: `${origin}/`, changefreq: "monthly", priority: 1 },
		{ loc: `${origin}/plan/`, changefreq: "monthly", priority: 0.9 },
		{ loc: `${origin}/lookup/`, changefreq: "weekly", priority: 0.9 },
		{ loc: `${origin}/lookup/sources`, changefreq: "monthly", priority: 0.6 },
		...foods.map((food) => ({
			loc: `${origin}/lookup/foods/${food.slug}`,
			changefreq: "monthly" as const,
			priority: 0.8,
		})),
		...recipes.map((recipe) => ({
			loc: `${origin}/lookup/recipes/${recipe.slug}`,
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

for (const legacy of ["/plan", "/lookup"]) {
	app.get(`${legacy}/sitemap.xml`, (c) => c.redirect("/sitemap.xml", 301));
	app.get(`${legacy}/robots.txt`, (c) => c.redirect("/robots.txt", 301));
}

export default app;
