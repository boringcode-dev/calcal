import type { ActivityLevel, Goal, Profile, Sex } from "@calcal/calc";
import type { Meta } from "@calcal/api";

export interface CalculatorState {
	profile: Profile;
	goal: Goal;
	paceKgPerWeek: number;
	durationWeeks: number;
}

const STORAGE_KEY = "calcal.tinh.profile";
const SEXES: readonly Sex[] = ["male", "female"];
const ACTIVITIES: readonly ActivityLevel[] = ["sedentary", "light", "moderate", "very", "extra"];
const GOALS: readonly Goal[] = ["lose", "maintain", "gain"];

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null;
}

function inRange(value: unknown, min: number, max: number): value is number {
	return typeof value === "number" && Number.isFinite(value) && value >= min && value <= max;
}

function isSex(value: unknown): value is Sex {
	return typeof value === "string" && SEXES.includes(value as Sex);
}

function isActivity(value: unknown): value is ActivityLevel {
	return typeof value === "string" && ACTIVITIES.includes(value as ActivityLevel);
}

function isGoal(value: unknown): value is Goal {
	return typeof value === "string" && GOALS.includes(value as Goal);
}

function defaultState(meta: Meta): CalculatorState {
	const defaults = meta.defaults;
	return {
		profile: {
			sex: defaults.sex,
			age: defaults.age,
			weightKg: defaults.weightKg,
			heightCm: defaults.heightCm,
			activity: defaults.activity,
			bodyFatPct: null,
		},
		goal: defaults.goal,
		paceKgPerWeek: defaults.paceKgPerWeek,
		durationWeeks: defaults.durationWeeks,
	};
}

export function loadState(meta: Meta): CalculatorState {
	const fallback = defaultState(meta);
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) {
			return fallback;
		}
		const parsed: unknown = JSON.parse(raw);
		if (!isRecord(parsed) || !isRecord(parsed.profile)) {
			return fallback;
		}
		const { profile } = parsed;
		const limits = meta.limits;
		if (
			!isSex(profile.sex) ||
			!isActivity(profile.activity) ||
			!inRange(profile.age, limits.ageMin, limits.ageMax) ||
			!inRange(profile.weightKg, limits.weightMin, limits.weightMax) ||
			!inRange(profile.heightCm, limits.heightMin, limits.heightMax) ||
			!isGoal(parsed.goal) ||
			!inRange(parsed.paceKgPerWeek, limits.paceMin, limits.paceMax) ||
			!inRange(parsed.durationWeeks, limits.durationMin, limits.durationMax)
		) {
			return fallback;
		}
		const bodyFatPct =
			profile.bodyFatPct === null
				? null
				: inRange(profile.bodyFatPct, limits.bodyFatMin, limits.bodyFatMax)
					? profile.bodyFatPct
					: fallback.profile.bodyFatPct;
		return {
			profile: {
				sex: profile.sex,
				age: profile.age,
				weightKg: profile.weightKg,
				heightCm: profile.heightCm,
				activity: profile.activity,
				bodyFatPct,
			},
			goal: parsed.goal,
			paceKgPerWeek: parsed.paceKgPerWeek,
			durationWeeks: parsed.durationWeeks,
		};
	} catch {
		return fallback;
	}
}

export function saveState(state: CalculatorState): void {
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
	} catch {
		// Persisting the profile is best-effort.
	}
}
