import { describe, expect, it } from "vitest";
import { computeBmr } from "../src/bmr";
import { targetKcal, tdee } from "../src/energy";
import { computeMacros } from "../src/macros";
import type { MacroMath, Profile } from "../src/types";

const profile: Profile = {
	sex: "male",
	age: 30,
	weightKg: 80,
	heightCm: 180,
	activity: "moderate",
	bodyFatPct: null,
};

const math: MacroMath = {
	proteinGPerKg: { lose: 2.2, recomp: 2.2, maintain: 1.8, muscle: 2.0, gain: 1.6 },
	fatEnergyPct: { lose: 30, recomp: 25, maintain: 30, muscle: 25, gain: 25 },
	fatFloorGPerKg: 0.5,
	atwater: { protein: 4, carbs: 4, fat: 9 },
};

describe("calculator journey", () => {
	it("matches the hand-computed reference case end to end", () => {
		const bmr = computeBmr(profile);
		expect(bmr.primary).toBe(1780);

		const tdeeKcal = tdee(bmr.primary, 1.55);
		expect(tdeeKcal).toBeCloseTo(2759, 5);

		const cutKcal = targetKcal(tdeeKcal, "lose", 0.5, 7700);
		expect(cutKcal).toBeCloseTo(2209, 5);

		const macros = computeMacros({
			kcal: cutKcal,
			weightKg: profile.weightKg,
			goal: "lose",
			...math,
		});
		expect(macros.protein).toBeCloseTo(176, 5);
		expect(macros.fat).toBeCloseTo(73.6333, 3);
		expect(macros.carbs).toBeCloseTo(210.575, 3);
		expect(macros.protein * 4 + macros.carbs * 4 + macros.fat * 9).toBeCloseTo(cutKcal, 6);
	});

	it("uses Katch-McArdle when body fat is provided", () => {
		const withFat = { ...profile, bodyFatPct: 20 };
		const bmr = computeBmr(withFat);
		expect(bmr.primary).toBeCloseTo(1752.4, 5);
		expect(bmr.primaryMethod).toBe("katch-mcardle");
	});

	it("gives recomp a different macro split from maintenance at the same calories", () => {
		const bmr = computeBmr(profile);
		const tdeeKcal = tdee(bmr.primary, 1.55);
		const recomp = computeMacros({
			kcal: tdeeKcal,
			weightKg: profile.weightKg,
			goal: "recomp",
			...math,
		});
		const maintain = computeMacros({
			kcal: tdeeKcal,
			weightKg: profile.weightKg,
			goal: "maintain",
			...math,
		});
		expect(recomp.protein).toBeCloseTo(176, 5);
		expect(maintain.protein).toBeCloseTo(144, 5);
		expect(recomp.fat).toBeCloseTo((tdeeKcal * 0.25) / 9, 3);
		expect(recomp.carbs).toBeGreaterThan(maintain.carbs);
	});
});
