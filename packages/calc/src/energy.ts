import type { Goal } from "./types";

export function tdee(bmr: number, activityFactor: number): number {
	if (!Number.isFinite(bmr) || !Number.isFinite(activityFactor) || activityFactor <= 0) {
		throw new RangeError("BMR and activity factor must be positive numbers");
	}
	return bmr * activityFactor;
}

export function targetKcal(
	tdeeKcal: number,
	goal: Goal,
	paceKgPerWeek: number,
	kcalPerKgFat: number,
): number {
	if (!Number.isFinite(paceKgPerWeek) || paceKgPerWeek < 0) {
		throw new RangeError("paceKgPerWeek must be zero or positive");
	}
	if (!Number.isFinite(kcalPerKgFat) || kcalPerKgFat <= 0) {
		throw new RangeError("kcalPerKgFat must be positive");
	}
	const dailyDelta = (paceKgPerWeek * kcalPerKgFat) / 7;
	if (goal === "lose") {
		return tdeeKcal - dailyDelta;
	}
	if (goal === "gain") {
		return tdeeKcal + dailyDelta;
	}
	return tdeeKcal;
}

export interface WeightProjectionInput {
	startKg: number;
	paceKgPerWeek: number;
	weeks: number;
	goal: Goal;
}

export interface WeightPoint {
	week: number;
	kg: number;
}

export function projectWeight(input: WeightProjectionInput): WeightPoint[] {
	if (!Number.isFinite(input.paceKgPerWeek) || input.paceKgPerWeek < 0) {
		throw new RangeError("paceKgPerWeek must be zero or positive");
	}
	if (!Number.isFinite(input.weeks) || input.weeks < 0 || !Number.isInteger(input.weeks)) {
		throw new RangeError("weeks must be a non-negative integer");
	}
	const direction = input.goal === "lose" ? -1 : input.goal === "gain" ? 1 : 0;
	return Array.from({ length: input.weeks + 1 }, (_, week) => ({
		week,
		kg: input.startKg + direction * input.paceKgPerWeek * week,
	}));
}
