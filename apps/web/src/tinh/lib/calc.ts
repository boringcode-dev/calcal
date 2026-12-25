import {
	computeBmr,
	computeMacros,
	minimumFeasibleKcal,
	projectComposition,
	targetKcal,
	tdee,
	WEIGHT_GOALS,
} from "@calcal/calc";
import type {
	BmrResult,
	CompositionProjection,
	MacroProfile,
	MacroTargets,
	WeightGoal,
} from "@calcal/calc";
import type { Meta } from "@calcal/api";
import type { CalculatorState } from "./profile";

export interface CalcResults {
	bmr: BmrResult;
	activityFactor: number;
	tdeeKcal: number;
	targets: Record<WeightGoal, number>;
	macroProfile: MacroProfile;
	composition: CompositionProjection;
	rawSelectedTargetKcal: number;
	selectedTargetKcal: number;
	targetClamped: boolean;
	macros: MacroTargets;
}

export function computeAll(state: CalculatorState, meta: Meta): CalcResults {
	const bmr = computeBmr(state.profile);
	const activityFactor =
		meta.activityFactors.find((entry) => entry.id === state.profile.activity)?.factor ?? 1.2;
	const tdeeKcal = tdee(bmr.primary, activityFactor);
	const composition = projectComposition({
		startWeightKg: state.profile.weightKg,
		weightGoal: state.weightGoal,
		paceKgPerWeek: state.paceKgPerWeek,
		weeks: state.durationWeeks,
		bodyFatPct: state.profile.bodyFatPct,
		targetBodyFatPct: state.targetBodyFatPct,
	});
	const macroProfile = composition.macroProfile;
	const atwater = {
		protein: meta.energy.proteinKcalPerG,
		carbs: meta.energy.carbsKcalPerG,
		fat: meta.energy.fatKcalPerG,
	};
	const rawTargets = Object.fromEntries(
		WEIGHT_GOALS.map((goal) => [
			goal,
			targetKcal(tdeeKcal, goal, state.paceKgPerWeek, meta.energy.kcalPerKgFat),
		]),
	) as Record<WeightGoal, number>;
	const floor = minimumFeasibleKcal({
		weightKg: state.profile.weightKg,
		goal: macroProfile,
		proteinGPerKg: meta.macroRanges.proteinGPerKg,
		fatFloorGPerKg: meta.macroRanges.fatFloorGPerKg,
		atwater,
	});
	// A calorie target below the protein target plus the fat floor cannot be
	// split into non-negative macros, so hold each target at that feasible floor.
	const targets = Object.fromEntries(
		WEIGHT_GOALS.map((goal) => [goal, Math.max(rawTargets[goal], floor)]),
	) as Record<WeightGoal, number>;
	const rawSelectedTargetKcal = rawTargets[state.weightGoal];
	const selectedTargetKcal = targets[state.weightGoal];
	const macros = computeMacros({
		kcal: selectedTargetKcal,
		weightKg: state.profile.weightKg,
		goal: macroProfile,
		proteinGPerKg: meta.macroRanges.proteinGPerKg,
		fatEnergyPct: meta.macroRanges.fatEnergyPct,
		fatFloorGPerKg: meta.macroRanges.fatFloorGPerKg,
		atwater,
	});
	return {
		bmr,
		activityFactor,
		tdeeKcal,
		targets,
		macroProfile,
		composition,
		rawSelectedTargetKcal,
		selectedTargetKcal,
		targetClamped: selectedTargetKcal > rawSelectedTargetKcal + 1e-9,
		macros,
	};
}
