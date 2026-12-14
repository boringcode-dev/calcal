import { createApiRouter, renderRobots, renderSitemap } from "@calcal/api";
import { Hono } from "hono";

const app = new Hono<{ Bindings: Env }>();
app.route("/an/api/v1", createApiRouter());

app.get("/an/sitemap.xml", (c) => {
	const origin = new URL(c.req.url).origin;
	return c.body(
		renderSitemap([{ loc: `${origin}/an/`, changefreq: "monthly", priority: 1 }]),
		200,
		{
			"Content-Type": "application/xml; charset=UTF-8",
			"Cache-Control": "public, max-age=3600",
		},
	);
});

app.get("/an/robots.txt", (c) => {
	const origin = new URL(c.req.url).origin;
	return c.body(renderRobots([`${origin}/an/sitemap.xml`]), 200, {
		"Content-Type": "text/plain; charset=UTF-8",
		"Cache-Control": "public, max-age=3600",
	});
});

export default app;
