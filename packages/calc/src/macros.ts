import type { MacroMath, MacroProfile, MacroTargets } from "./types";

export interface MacroInput extends MacroMath {
	kcal: number;
	weightKg: number;
	goal: MacroProfile;
}

export interface MinimumFeasibleInput {
	weightKg: number;
	goal: MacroProfile;
	proteinGPerKg: Record<MacroProfile, number>;
	fatFloorGPerKg: number;
	atwater: { protein: number; carbs: number; fat: number };
}

export function minimumFeasibleKcal(input: MinimumFeasibleInput): number {
	if (!Number.isFinite(input.weightKg) || input.weightKg <= 0) {
		throw new RangeError("weightKg must be positive");
	}
	return (
		input.weightKg *
		(input.proteinGPerKg[input.goal] * input.atwater.protein +
			input.fatFloorGPerKg * input.atwater.fat)
	);
}

export function computeMacros(input: MacroInput): MacroTargets {
	if (!Number.isFinite(input.kcal) || input.kcal <= 0) {
		throw new RangeError("kcal must be positive");
	}
	if (!Number.isFinite(input.weightKg) || input.weightKg <= 0) {
		throw new RangeError("weightKg must be positive");
	}

	const atwater = input.atwater;
	let protein = input.weightKg * input.proteinGPerKg[input.goal];
	const maxProtein = input.kcal / atwater.protein;
	if (protein > maxProtein) {
		protein = maxProtein;
	}

	const fatTarget = (input.kcal * input.fatEnergyPct[input.goal]) / 100 / atwater.fat;
	const fatFloor = input.weightKg * input.fatFloorGPerKg;
	let fat = Math.max(fatTarget, fatFloor);

	let carbs = (input.kcal - protein * atwater.protein - fat * atwater.fat) / atwater.carbs;
	if (carbs < 0) {
		const maxFat = (input.kcal - protein * atwater.protein) / atwater.fat;
		fat = Math.max(0, Math.min(fat, maxFat));
		carbs = (input.kcal - protein * atwater.protein - fat * atwater.fat) / atwater.carbs;
	}

	return {
		kcal: input.kcal,
		protein,
		carbs: Math.max(0, carbs),
		fat,
	};
}
