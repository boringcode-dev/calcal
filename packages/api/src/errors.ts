import type { Context } from "hono";
import type { ProblemDetails } from "./types";

const TITLES: Record<number, string> = {
	400: "Bad Request",
	404: "Not Found",
	500: "Internal Server Error",
};

export function problem(c: Context, status: 400 | 404 | 500, detail: string): Response {
	const body: ProblemDetails = {
		type: "about:blank",
		title: TITLES[status] ?? "Error",
		status,
		detail,
	};
	return c.body(JSON.stringify(body), status, {
		"Content-Type": "application/problem+json; charset=UTF-8",
		"Cache-Control": "no-store",
	});
}
