import type {
	Food,
	FoodCategory,
	FoodListResponse,
	MealKind,
	Meta,
	ProblemDetails,
	Recipe,
	RecipeListResponse,
} from "./types";

export class ApiError extends Error {
	readonly status: number;
	readonly problem: ProblemDetails;

	constructor(problem: ProblemDetails, status: number) {
		super(problem.detail);
		this.name = "ApiError";
		this.status = status;
		this.problem = problem;
	}
}

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
	const response = await fetch(url, {
		headers: { Accept: "application/json" },
		...init,
	});
	if (!response.ok) {
		let problem: ProblemDetails;
		try {
			problem = await response.json<ProblemDetails>();
		} catch {
			problem = {
				type: "about:blank",
				title: response.statusText || "Request failed",
				status: response.status,
				detail: "Request failed",
			};
		}
		throw new ApiError(problem, response.status);
	}
	return await response.json<T>();
}

function buildUrl(base: string, path: string, params?: Record<string, string | undefined>): string {
	const search = new URLSearchParams();
	if (params) {
		for (const [key, value] of Object.entries(params)) {
			if (value !== undefined && value !== "") {
				search.set(key, value);
			}
		}
	}
	const query = search.toString();
	return `${base}${path}${query ? `?${query}` : ""}`;
}

export interface ApiClient {
	meta(): Promise<Meta>;
	foods(params?: { category?: FoodCategory; q?: string }): Promise<Food[]>;
	food(slug: string): Promise<Food>;
	recipes(params?: { kind?: MealKind; q?: string }): Promise<Recipe[]>;
	recipe(slug: string): Promise<Recipe>;
}

export function createApiClient(baseUrl: string): ApiClient {
	const base = baseUrl.replace(/\/$/, "");
	return {
		meta: () => fetchJson<Meta>(`${base}/api/v1/meta`, { cache: "no-cache" }),
		foods: async (params) =>
			(
				await fetchJson<FoodListResponse>(
					buildUrl(base, "/api/v1/foods", {
						category: params?.category,
						q: params?.q,
					}),
				)
			).foods,
		food: (slug) => fetchJson<Food>(`${base}/api/v1/foods/${encodeURIComponent(slug)}`),
		recipes: async (params) =>
			(
				await fetchJson<RecipeListResponse>(
					buildUrl(base, "/api/v1/recipes", {
						kind: params?.kind,
						q: params?.q,
					}),
				)
			).recipes,
		recipe: (slug) => fetchJson<Recipe>(`${base}/api/v1/recipes/${encodeURIComponent(slug)}`),
	};
}
