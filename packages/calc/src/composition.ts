import { projectWeight } from "./energy";
import type { FatDirection, MacroProfile, WeightGoal } from "./types";

export interface CompositionProjectionInput {
	startWeightKg: number;
	weightGoal: WeightGoal;
	paceKgPerWeek: number;
	weeks: number;
	bodyFatPct: number | null;
	targetBodyFatPct: number | null;
}

export interface CompositionPoint {
	week: number;
	weightKg: number;
	fatKg: number | null;
	leanKg: number | null;
}

export interface CompositionProjection {
	points: CompositionPoint[];
	targetWeightKg: number;
	startFatKg: number | null;
	endFatKg: number | null;
	startLeanKg: number | null;
	endLeanKg: number | null;
	fatChangeKg: number | null;
	leanChangeKg: number | null;
	fatDirection: FatDirection | null;
	macroProfile: MacroProfile;
}

const FAT_DIRECTION_TOLERANCE_KG = 0.05;

export function resolveMacroProfile(
	weightGoal: WeightGoal,
	fatDirection: FatDirection | null,
): MacroProfile {
	if (weightGoal === "lose") {
		return "lose";
	}
	if (weightGoal === "maintain") {
		return fatDirection === "lose" ? "recomp" : "maintain";
	}
	if (fatDirection === "lose") {
		return "recomp";
	}
	if (fatDirection === "gain") {
		return "gain";
	}
	return "muscle";
}

export function projectComposition(input: CompositionProjectionInput): CompositionProjection {
	if (input.bodyFatPct !== null && (input.bodyFatPct < 0 || input.bodyFatPct > 100)) {
		throw new RangeError("bodyFatPct must be between 0 and 100");
	}
	if (
		input.targetBodyFatPct !== null &&
		(input.targetBodyFatPct < 0 || input.targetBodyFatPct > 100)
	) {
		throw new RangeError("targetBodyFatPct must be between 0 and 100");
	}
	const weightPoints = projectWeight({
		startKg: input.startWeightKg,
		paceKgPerWeek: input.paceKgPerWeek,
		weeks: input.weeks,
		goal: input.weightGoal,
	});
	const targetWeightKg = weightPoints[weightPoints.length - 1]?.kg ?? input.startWeightKg;

	if (input.bodyFatPct === null || input.targetBodyFatPct === null) {
		return {
			points: weightPoints.map((point) => ({
				week: point.week,
				weightKg: point.kg,
				fatKg: null,
				leanKg: null,
			})),
			targetWeightKg,
			startFatKg: null,
			endFatKg: null,
			startLeanKg: null,
			endLeanKg: null,
			fatChangeKg: null,
			leanChangeKg: null,
			fatDirection: null,
			macroProfile: resolveMacroProfile(input.weightGoal, null),
		};
	}

	const startFatKg = (input.startWeightKg * input.bodyFatPct) / 100;
	const endFatKg = input.weeks === 0 ? startFatKg : (targetWeightKg * input.targetBodyFatPct) / 100;
	const startLeanKg = input.startWeightKg - startFatKg;
	const endLeanKg = targetWeightKg - endFatKg;
	const fatChangeKg = endFatKg - startFatKg;
	const leanChangeKg = endLeanKg - startLeanKg;
	const fatDirection: FatDirection =
		Math.abs(fatChangeKg) < FAT_DIRECTION_TOLERANCE_KG
			? "maintain"
			: fatChangeKg < 0
				? "lose"
				: "gain";
	const points = weightPoints.map((point) => {
		const fraction = input.weeks === 0 ? 0 : point.week / input.weeks;
		const fatKg = startFatKg + fatChangeKg * fraction;
		return {
			week: point.week,
			weightKg: point.kg,
			fatKg,
			leanKg: point.kg - fatKg,
		};
	});
	return {
		points,
		targetWeightKg,
		startFatKg,
		endFatKg: points[points.length - 1]?.fatKg ?? endFatKg,
		startLeanKg,
		endLeanKg: points[points.length - 1]?.leanKg ?? endLeanKg,
		fatChangeKg,
		leanChangeKg,
		fatDirection,
		macroProfile: resolveMacroProfile(input.weightGoal, fatDirection),
	};
}
