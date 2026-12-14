import { useEffect, useState } from "react";
import type { Food, FoodCategory, MealKind, Meta, Recipe } from "@calcal/api";
import { api } from "./api";

export type ApiState<T> =
	{ status: "loading" } | { status: "error"; error: Error } | { status: "ready"; data: T };

export type ApiResult<T> = ApiState<T> & { reload: () => void };

function toError(value: unknown): Error {
	return value instanceof Error ? value : new Error(String(value));
}

export function useDebouncedValue<T>(value: T, delayMs: number): T {
	const [debounced, setDebounced] = useState(value);
	useEffect(() => {
		const handle = setTimeout(() => setDebounced(value), delayMs);
		return () => clearTimeout(handle);
	}, [value, delayMs]);
	return debounced;
}

export function useMeta(): ApiResult<Meta> {
	const [state, setState] = useState<ApiState<Meta>>({ status: "loading" });
	const [nonce, setNonce] = useState(0);
	useEffect(() => {
		let alive = true;
		setState({ status: "loading" });
		api
			.meta()
			.then((data) => {
				if (alive) {
					setState({ status: "ready", data });
				}
			})
			.catch((error: unknown) => {
				if (alive) {
					setState({ status: "error", error: toError(error) });
				}
			});
		return () => {
			alive = false;
		};
	}, [nonce]);
	return { ...state, reload: () => setNonce((value) => value + 1) };
}

export function useFoods(params: { category?: FoodCategory; q?: string }): ApiResult<Food[]> {
	const [state, setState] = useState<ApiState<Food[]>>({ status: "loading" });
	const [nonce, setNonce] = useState(0);
	const { category, q } = params;
	useEffect(() => {
		let alive = true;
		setState({ status: "loading" });
		api
			.foods({ category, q })
			.then((data) => {
				if (alive) {
					setState({ status: "ready", data });
				}
			})
			.catch((error: unknown) => {
				if (alive) {
					setState({ status: "error", error: toError(error) });
				}
			});
		return () => {
			alive = false;
		};
	}, [category, q, nonce]);
	return { ...state, reload: () => setNonce((value) => value + 1) };
}

export function useRecipes(params: { kind?: MealKind; q?: string }): ApiResult<Recipe[]> {
	const [state, setState] = useState<ApiState<Recipe[]>>({ status: "loading" });
	const [nonce, setNonce] = useState(0);
	const { kind, q } = params;
	useEffect(() => {
		let alive = true;
		setState({ status: "loading" });
		api
			.recipes({ kind, q })
			.then((data) => {
				if (alive) {
					setState({ status: "ready", data });
				}
			})
			.catch((error: unknown) => {
				if (alive) {
					setState({ status: "error", error: toError(error) });
				}
			});
		return () => {
			alive = false;
		};
	}, [kind, q, nonce]);
	return { ...state, reload: () => setNonce((value) => value + 1) };
}

export function useFood(slug: string): ApiResult<Food> {
	const [state, setState] = useState<ApiState<Food>>({ status: "loading" });
	const [nonce, setNonce] = useState(0);
	useEffect(() => {
		let alive = true;
		setState({ status: "loading" });
		api
			.food(slug)
			.then((data) => {
				if (alive) {
					setState({ status: "ready", data });
				}
			})
			.catch((error: unknown) => {
				if (alive) {
					setState({ status: "error", error: toError(error) });
				}
			});
		return () => {
			alive = false;
		};
	}, [slug, nonce]);
	return { ...state, reload: () => setNonce((value) => value + 1) };
}

export function useRecipe(slug: string): ApiResult<Recipe> {
	const [state, setState] = useState<ApiState<Recipe>>({ status: "loading" });
	const [nonce, setNonce] = useState(0);
	useEffect(() => {
		let alive = true;
		setState({ status: "loading" });
		api
			.recipe(slug)
			.then((data) => {
				if (alive) {
					setState({ status: "ready", data });
				}
			})
			.catch((error: unknown) => {
				if (alive) {
					setState({ status: "error", error: toError(error) });
				}
			});
		return () => {
			alive = false;
		};
	}, [slug, nonce]);
	return { ...state, reload: () => setNonce((value) => value + 1) };
}
