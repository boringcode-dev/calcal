import { describe, expect, it } from "vitest";
import { projectComposition, resolveMacroProfile } from "../src/composition";

describe("resolveMacroProfile", () => {
	it("uses cut macros for weight loss and maintenance profile when not losing fat", () => {
		expect(resolveMacroProfile("lose", "lose")).toBe("lose");
		expect(resolveMacroProfile("lose", null)).toBe("lose");
	});

	it("uses recomp when maintaining or gaining weight while losing fat", () => {
		expect(resolveMacroProfile("maintain", "lose")).toBe("recomp");
		expect(resolveMacroProfile("gain", "lose")).toBe("recomp");
	});

	it("distinguishes lean muscle gain from general gain", () => {
		expect(resolveMacroProfile("gain", "maintain")).toBe("muscle");
		expect(resolveMacroProfile("gain", null)).toBe("muscle");
		expect(resolveMacroProfile("gain", "gain")).toBe("gain");
		expect(resolveMacroProfile("maintain", null)).toBe("maintain");
	});
});

describe("projectComposition", () => {
	it("projects weight and fat mass linearly to the targets", () => {
		const result = projectComposition({
			startWeightKg: 80,
			weightGoal: "lose",
			paceKgPerWeek: 0.5,
			weeks: 8,
			bodyFatPct: 25,
			targetBodyFatPct: 15,
		});
		expect(result.points).toHaveLength(9);
		expect(result.targetWeightKg).toBeCloseTo(76, 5);
		expect(result.startFatKg).toBeCloseTo(20, 5);
		expect(result.endFatKg).toBeCloseTo(76 * 0.15, 5);
		expect(result.startLeanKg).toBeCloseTo(60, 5);
		expect(result.endLeanKg).toBeCloseTo(76 - 76 * 0.15, 5);
		expect(result.fatChangeKg).toBeCloseTo(76 * 0.15 - 20, 5);
		expect(result.fatDirection).toBe("lose");
		expect(result.macroProfile).toBe("lose");
		const midpoint = result.points[4];
		expect(midpoint?.weightKg).toBeCloseTo(78, 5);
		expect(midpoint?.fatKg).toBeCloseTo((20 + 76 * 0.15) / 2, 5);
		expect(midpoint?.leanKg).toBeCloseTo(78 - (20 + 76 * 0.15) / 2, 5);
	});

	it("projects recomp at flat weight with fat falling", () => {
		const result = projectComposition({
			startWeightKg: 80,
			weightGoal: "maintain",
			paceKgPerWeek: 0.5,
			weeks: 8,
			bodyFatPct: 25,
			targetBodyFatPct: 20,
		});
		expect(result.targetWeightKg).toBe(80);
		expect(result.endFatKg).toBeCloseTo(16, 5);
		expect(result.fatChangeKg).toBeCloseTo(-4, 5);
		expect(result.fatDirection).toBe("lose");
		expect(result.macroProfile).toBe("recomp");
	});

	it("projects weight gain with fat falling as recomp", () => {
		const result = projectComposition({
			startWeightKg: 70,
			weightGoal: "gain",
			paceKgPerWeek: 0.25,
			weeks: 12,
			bodyFatPct: 20,
			targetBodyFatPct: 15,
		});
		expect(result.targetWeightKg).toBeCloseTo(73, 5);
		expect(result.endFatKg).toBeCloseTo(73 * 0.15, 5);
		expect(result.fatDirection).toBe("lose");
		expect(result.macroProfile).toBe("recomp");
	});

	it("projects weight gain with fat rising as general gain", () => {
		const result = projectComposition({
			startWeightKg: 60,
			weightGoal: "gain",
			paceKgPerWeek: 0.5,
			weeks: 8,
			bodyFatPct: 15,
			targetBodyFatPct: 20,
		});
		expect(result.fatChangeKg).toBeCloseTo(64 * 0.2 - 9, 5);
		expect(result.fatDirection).toBe("gain");
		expect(result.macroProfile).toBe("gain");
	});

	it("returns weight-only points when body fat or target is missing", () => {
		const result = projectComposition({
			startWeightKg: 60,
			weightGoal: "gain",
			paceKgPerWeek: 0.5,
			weeks: 2,
			bodyFatPct: null,
			targetBodyFatPct: 18,
		});
		expect(result.points.map((point) => point.weightKg)).toEqual([60, 60.5, 61]);
		expect(result.points.every((point) => point.fatKg === null)).toBe(true);
		expect(result.fatDirection).toBeNull();
		expect(result.macroProfile).toBe("muscle");
	});

	it("handles zero weeks without dividing by zero", () => {
		const result = projectComposition({
			startWeightKg: 70,
			weightGoal: "maintain",
			paceKgPerWeek: 0.5,
			weeks: 0,
			bodyFatPct: 20,
			targetBodyFatPct: 15,
		});
		expect(result.points).toHaveLength(1);
		expect(result.points[0]?.fatKg).toBeCloseTo(14, 5);
		expect(result.fatDirection).toBe("maintain");
	});
});
