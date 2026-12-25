import { describe, expect, it } from "vitest";
import { bmrHarrisBenedictRevised, bmrKatchMcArdle, bmrMifflin, computeBmr } from "../src/bmr";
import type { Profile } from "../src/types";

const baseProfile: Profile = {
	sex: "male",
	age: 30,
	weightKg: 80,
	heightCm: 180,
	activity: "moderate",
	bodyFatPct: null,
};

describe("bmrMifflin", () => {
	it("computes the male equation", () => {
		expect(bmrMifflin({ sex: "male", weightKg: 80, heightCm: 180, age: 30 })).toBe(1780);
	});

	it("computes the female equation", () => {
		expect(bmrMifflin({ sex: "female", weightKg: 55, heightCm: 165, age: 25 })).toBeCloseTo(
			1295.25,
			5,
		);
	});
});

describe("bmrHarrisBenedictRevised", () => {
	it("computes the revised male equation", () => {
		expect(
			bmrHarrisBenedictRevised({ sex: "male", weightKg: 80, heightCm: 180, age: 30 }),
		).toBeCloseTo(1853.632, 5);
	});

	it("computes the revised female equation", () => {
		expect(
			bmrHarrisBenedictRevised({ sex: "female", weightKg: 55, heightCm: 165, age: 25 }),
		).toBeCloseTo(1359.098, 5);
	});
});

describe("bmrKatchMcArdle", () => {
	it("uses lean body mass at 20% body fat", () => {
		expect(bmrKatchMcArdle({ weightKg: 80, bodyFatPct: 20 })).toBeCloseTo(1752.4, 5);
	});

	it("handles 0% body fat", () => {
		expect(bmrKatchMcArdle({ weightKg: 80, bodyFatPct: 0 })).toBeCloseTo(2098, 5);
	});
});

describe("computeBmr", () => {
	it("uses Mifflin as primary when body fat is absent", () => {
		const result = computeBmr(baseProfile);
		expect(result.primary).toBe(1780);
		expect(result.primaryMethod).toBe("mifflin");
		expect(result.katchMcArdle).toBeNull();
		expect(result.harrisBenedict).toBeCloseTo(1853.632, 5);
	});

	it("uses Katch-McArdle as primary when body fat is present", () => {
		const result = computeBmr({ ...baseProfile, bodyFatPct: 20 });
		expect(result.primary).toBeCloseTo(1752.4, 5);
		expect(result.primaryMethod).toBe("katch-mcardle");
		expect(result.katchMcArdle).toBeCloseTo(1752.4, 5);
		expect(result.mifflin).toBe(1780);
	});

	it("rejects body fat outside 0-100", () => {
		expect(() => computeBmr({ ...baseProfile, bodyFatPct: 101 })).toThrow(RangeError);
		expect(() => computeBmr({ ...baseProfile, bodyFatPct: -1 })).toThrow(RangeError);
	});
});
