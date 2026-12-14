import { useEffect, useState } from "react";
import type { Food, Meta, Recipe } from "@calcal/api";
import { api } from "./api";

export type ApiState<T> =
	{ status: "loading" } | { status: "error"; error: Error } | { status: "ready"; data: T };

export type ApiResult<T> = ApiState<T> & { reload: () => void };

function toError(value: unknown): Error {
	return value instanceof Error ? value : new Error(String(value));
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

export function useFoods(): ApiResult<Food[]> {
	const [state, setState] = useState<ApiState<Food[]>>({ status: "loading" });
	const [nonce, setNonce] = useState(0);
	useEffect(() => {
		let alive = true;
		setState({ status: "loading" });
		api
			.foods()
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

export function useRecipes(): ApiResult<Recipe[]> {
	const [state, setState] = useState<ApiState<Recipe[]>>({ status: "loading" });
	const [nonce, setNonce] = useState(0);
	useEffect(() => {
		let alive = true;
		setState({ status: "loading" });
		api
			.recipes()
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
