import { computeBmr, computeMacros, minimumFeasibleKcal, targetKcal, tdee } from "@calcal/calc";
import type { BmrResult, Goal, MacroTargets } from "@calcal/calc";
import type { Meta } from "@calcal/api";
import type { CalculatorState } from "./profile";

export interface CalcResults {
	bmr: BmrResult;
	activityFactor: number;
	tdeeKcal: number;
	targets: { lose: number; maintain: number; gain: number };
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
	const atwater = {
		protein: meta.energy.proteinKcalPerG,
		carbs: meta.energy.carbsKcalPerG,
		fat: meta.energy.fatKcalPerG,
	};
	const rawTargets: Record<Goal, number> = {
		lose: targetKcal(tdeeKcal, "lose", state.paceKgPerWeek, meta.energy.kcalPerKgFat),
		maintain: tdeeKcal,
		gain: targetKcal(tdeeKcal, "gain", state.paceKgPerWeek, meta.energy.kcalPerKgFat),
	};
	const floorFor = (goal: Goal) =>
		minimumFeasibleKcal({
			weightKg: state.profile.weightKg,
			goal,
			proteinGPerKg: meta.macroRanges.proteinGPerKg,
			fatFloorGPerKg: meta.macroRanges.fatFloorGPerKg,
			atwater,
		});
	// A calorie target below the protein target plus the fat floor cannot be
	// split into non-negative macros, so hold each target at that feasible floor.
	const targets = {
		lose: Math.max(rawTargets.lose, floorFor("lose")),
		maintain: Math.max(rawTargets.maintain, floorFor("maintain")),
		gain: Math.max(rawTargets.gain, floorFor("gain")),
	};
	const rawSelectedTargetKcal = rawTargets[state.goal];
	const selectedTargetKcal = targets[state.goal];
	const macros = computeMacros({
		kcal: selectedTargetKcal,
		weightKg: state.profile.weightKg,
		goal: state.goal,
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
		rawSelectedTargetKcal,
		selectedTargetKcal,
		targetClamped: selectedTargetKcal > rawSelectedTargetKcal + 1e-9,
		macros,
	};
}
