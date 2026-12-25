import type { WeightGoal } from "@calcal/calc";
import { getStoredLang } from "@calcal/i18n";
import type { Lang } from "@calcal/i18n";

function withTrailingSlash(url: string): string {
	return url.endsWith("/") ? url : `${url}/`;
}

function devUrl(port: number, path: string): string | undefined {
	if (!import.meta.env.DEV || typeof window === "undefined") {
		return undefined;
	}
	return `${window.location.protocol}//${window.location.hostname}:${port}${path}`;
}

export const APP_URLS = {
	tinh: withTrailingSlash(import.meta.env.VITE_TINH_URL ?? devUrl(5173, "/") ?? "/"),
	an: withTrailingSlash(import.meta.env.VITE_AN_URL ?? devUrl(5174, "/plan/") ?? "/plan/"),
	traCuu: withTrailingSlash(
		import.meta.env.VITE_TRA_CUU_URL ?? devUrl(5175, "/lookup/") ?? "/lookup/",
	),
} as const;

export interface PlanHandoff {
	kcal: number;
	protein: number;
	carbs: number;
	fat: number;
	goal: WeightGoal;
	pace: number;
}

export function planHandoffUrl(targets: PlanHandoff): string {
	const params = new URLSearchParams({
		kcal: String(Math.round(targets.kcal)),
		protein: String(Math.round(targets.protein)),
		carbs: String(Math.round(targets.carbs)),
		fat: String(Math.round(targets.fat)),
		goal: targets.goal,
		pace: targets.pace.toFixed(2),
	});
	const lang = getStoredLang();
	if (lang) {
		params.set("lang", lang);
	}
	return `${APP_URLS.an}?${params.toString()}`;
}

export function foodHandoffUrl(slug: string): string {
	const params = new URLSearchParams({ food: slug });
	const lang = getStoredLang();
	if (lang) {
		params.set("lang", lang);
	}
	return `${APP_URLS.an}?${params.toString()}`;
}

export function withLang(url: string, lang: Lang | null = getStoredLang()): string {
	if (!lang) {
		return url;
	}
	const hashIndex = url.indexOf("#");
	const hash = hashIndex >= 0 ? url.slice(hashIndex) : "";
	const base = hashIndex >= 0 ? url.slice(0, hashIndex) : url;
	const separator = base.includes("?") ? "&" : "?";
	return `${base}${separator}lang=${lang}${hash}`;
}

export function lookupFoodUrl(slug: string): string {
	return withLang(`${APP_URLS.traCuu}foods/${encodeURIComponent(slug)}`);
}

export function lookupRecipeUrl(slug: string): string {
	return withLang(`${APP_URLS.traCuu}recipes/${encodeURIComponent(slug)}`);
}
