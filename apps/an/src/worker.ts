import { createApiRouter, renderRobots, renderSitemap } from "@calcal/api";
import { Hono } from "hono";

const app = new Hono<{ Bindings: Env }>();
app.route("/plan/api/v1", createApiRouter());

app.get("/plan/sitemap.xml", (c) => {
	const origin = new URL(c.req.url).origin;
	return c.body(
		renderSitemap([{ loc: `${origin}/plan/`, changefreq: "monthly", priority: 1 }]),
		200,
		{
			"Content-Type": "application/xml; charset=UTF-8",
			"Cache-Control": "public, max-age=3600",
		},
	);
});

app.get("/plan/robots.txt", (c) => {
	const origin = new URL(c.req.url).origin;
	return c.body(renderRobots([`${origin}/plan/sitemap.xml`]), 200, {
		"Content-Type": "text/plain; charset=UTF-8",
		"Cache-Control": "public, max-age=3600",
	});
});

export default app;
