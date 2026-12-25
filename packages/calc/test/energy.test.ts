import { describe, expect, it } from "vitest";
import { computeMacros, minimumFeasibleKcal } from "../src/macros";
import { goalDirection, projectWeight, targetKcal, tdee } from "../src/energy";
import type { MacroMath } from "../src/types";

const macroMath: MacroMath = {
	proteinGPerKg: { lose: 2.2, recomp: 2.2, maintain: 1.8, muscle: 2.0, gain: 1.6 },
	fatEnergyPct: { lose: 30, recomp: 25, maintain: 30, muscle: 25, gain: 25 },
	fatFloorGPerKg: 0.5,
	atwater: { protein: 4, carbs: 4, fat: 9 },
};

describe("tdee", () => {
	it("multiplies BMR by the activity factor", () => {
		expect(tdee(1780, 1.55)).toBeCloseTo(2759, 5);
		expect(tdee(1780, 1.2)).toBeCloseTo(2136, 5);
	});
});

describe("targetKcal", () => {
	it("subtracts the pace deficit for a cut", () => {
		expect(targetKcal(2500, "lose", 0.5, 7700)).toBeCloseTo(1950, 5);
	});

	it("adds the pace surplus for a gain", () => {
		expect(targetKcal(2500, "gain", 0.5, 7700)).toBeCloseTo(3050, 5);
	});

	it("returns TDEE for maintenance", () => {
		expect(targetKcal(2500, "maintain", 1, 7700)).toBeCloseTo(2500, 5);
	});

	it("uses the 7700 kcal/kg constant for the daily delta", () => {
		expect(targetKcal(2500, "lose", 0.25, 7700)).toBeCloseTo(2225, 5);
		expect(targetKcal(2500, "lose", 1, 7700)).toBeCloseTo(1400, 5);
	});

	it("rejects a negative pace", () => {
		expect(() => targetKcal(2500, "lose", -0.5, 7700)).toThrow(RangeError);
	});
});

describe("goalDirection", () => {
	it("maps each weight goal to a calorie direction", () => {
		expect(goalDirection("lose")).toBe(-1);
		expect(goalDirection("maintain")).toBe(0);
		expect(goalDirection("gain")).toBe(1);
	});
});

describe("computeMacros", () => {
	it("splits a 2000 kcal cut for an 80 kg person", () => {
		const macros = computeMacros({
			kcal: 2000,
			weightKg: 80,
			goal: "lose",
			...macroMath,
		});
		expect(macros.protein).toBeCloseTo(176, 5);
		expect(macros.fat).toBeCloseTo(66.6667, 3);
		expect(macros.carbs).toBeCloseTo(174, 5);
		expect(macros.protein * 4 + macros.carbs * 4 + macros.fat * 9).toBeCloseTo(2000, 6);
	});

	it("uses the maintenance protein target", () => {
		const macros = computeMacros({
			kcal: 2000,
			weightKg: 80,
			goal: "maintain",
			...macroMath,
		});
		expect(macros.protein).toBeCloseTo(144, 5);
		expect(macros.carbs).toBeCloseTo(206, 5);
	});

	it("uses the recomp protein and fat targets at maintenance calories", () => {
		const macros = computeMacros({
			kcal: 2000,
			weightKg: 80,
			goal: "recomp",
			...macroMath,
		});
		expect(macros.protein).toBeCloseTo(176, 5);
		expect(macros.fat).toBeCloseTo(55.5556, 3);
		expect(macros.carbs).toBeCloseTo(199, 5);
	});

	it("uses the muscle gain protein and fat targets", () => {
		const macros = computeMacros({
			kcal: 2000,
			weightKg: 80,
			goal: "muscle",
			...macroMath,
		});
		expect(macros.protein).toBeCloseTo(160, 5);
		expect(macros.fat).toBeCloseTo(55.5556, 3);
		expect(macros.carbs).toBeCloseTo(215, 5);
	});

	it("uses the gain protein and fat targets", () => {
		const macros = computeMacros({
			kcal: 2000,
			weightKg: 80,
			goal: "gain",
			...macroMath,
		});
		expect(macros.protein).toBeCloseTo(128, 5);
		expect(macros.fat).toBeCloseTo(55.5556, 3);
		expect(macros.carbs).toBeCloseTo(247, 5);
	});

	it("applies the fat floor when the energy share is lower", () => {
		const macros = computeMacros({
			kcal: 1200,
			weightKg: 55,
			goal: "lose",
			...macroMath,
			fatEnergyPct: { lose: 20, recomp: 25, maintain: 30, muscle: 25, gain: 25 },
		});
		expect(macros.fat).toBeCloseTo(27.5, 5);
		expect(macros.carbs).toBeGreaterThan(0);
	});

	it("never returns negative macros on a tiny target", () => {
		const macros = computeMacros({
			kcal: 600,
			weightKg: 80,
			goal: "lose",
			...macroMath,
		});
		expect(macros.protein).toBeCloseTo(150, 5);
		expect(macros.fat).toBe(0);
		expect(macros.carbs).toBe(0);
		expect(macros.protein * 4).toBeLessThanOrEqual(600 + 1e-9);
	});

	it("rejects non-positive calories or weight", () => {
		expect(() => computeMacros({ kcal: 0, weightKg: 80, goal: "lose", ...macroMath })).toThrow(
			RangeError,
		);
		expect(() => computeMacros({ kcal: 2000, weightKg: 0, goal: "lose", ...macroMath })).toThrow(
			RangeError,
		);
	});
});

describe("minimumFeasibleKcal", () => {
	it("is the energy of the protein target plus the fat floor", () => {
		const floor = minimumFeasibleKcal({
			weightKg: 80,
			goal: "lose",
			proteinGPerKg: macroMath.proteinGPerKg,
			fatFloorGPerKg: macroMath.fatFloorGPerKg,
			atwater: macroMath.atwater,
		});
		expect(floor).toBeCloseTo(1064, 5);
	});

	it("keeps a small profile's macros feasible at the floor", () => {
		const weightKg = 45;
		const floor = minimumFeasibleKcal({
			weightKg,
			goal: "lose",
			proteinGPerKg: macroMath.proteinGPerKg,
			fatFloorGPerKg: macroMath.fatFloorGPerKg,
			atwater: macroMath.atwater,
		});
		expect(floor).toBeCloseTo(598.5, 5);
		const macros = computeMacros({ kcal: floor, weightKg, goal: "lose", ...macroMath });
		expect(macros.protein).toBeCloseTo(99, 5);
		expect(macros.fat).toBeCloseTo(22.5, 5);
		expect(macros.carbs).toBeCloseTo(0, 5);
	});
});

describe("projectWeight", () => {
	it("projects a linear cut over four weeks", () => {
		const points = projectWeight({ startKg: 80, paceKgPerWeek: 0.5, weeks: 4, goal: "lose" });
		expect(points).toHaveLength(5);
		expect(points.map((point) => point.week)).toEqual([0, 1, 2, 3, 4]);
		expect(points.map((point) => point.kg)).toEqual([80, 79.5, 79, 78.5, 78]);
	});

	it("projects a gain", () => {
		const points = projectWeight({ startKg: 60, paceKgPerWeek: 0.25, weeks: 2, goal: "gain" });
		expect(points.map((point) => point.kg)).toEqual([60, 60.25, 60.5]);
	});

	it("stays flat on maintenance", () => {
		const points = projectWeight({ startKg: 70, paceKgPerWeek: 1, weeks: 3, goal: "maintain" });
		expect(points.map((point) => point.kg)).toEqual([70, 70, 70, 70]);
	});

	it("rejects a negative pace or negative weeks", () => {
		expect(() =>
			projectWeight({ startKg: 80, paceKgPerWeek: -0.5, weeks: 4, goal: "lose" }),
		).toThrow(RangeError);
		expect(() =>
			projectWeight({ startKg: 80, paceKgPerWeek: 0.5, weeks: -1, goal: "lose" }),
		).toThrow(RangeError);
	});
});
