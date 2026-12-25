import { describe, expect, it } from "vitest";
import { MACRO_PROFILES } from "@calcal/calc";
import { META } from "../src/meta";

describe("META", () => {
	it("has five activity factors in ascending order", () => {
		expect(META.activityFactors).toHaveLength(5);
		const factors = META.activityFactors.map((entry) => entry.factor);
		expect(factors).toEqual([...factors].sort((a, b) => a - b));
	});

	it("cites every formula with a resolvable HTTPS URL", () => {
		for (const formula of META.formulas) {
			expect(formula.citation.length).toBeGreaterThan(20);
			expect(formula.url.startsWith("https://")).toBe(true);
		}
	});

	it("keeps macro ranges ordered", () => {
		expect(META.macroRanges.fatPctMin).toBeLessThan(META.macroRanges.fatPctMax);
		for (const goal of MACRO_PROFILES) {
			expect(META.macroRanges.proteinGPerKg[goal]).toBeGreaterThan(0);
			expect(META.macroRanges.fatEnergyPct[goal]).toBeGreaterThanOrEqual(
				META.macroRanges.fatPctMin,
			);
			expect(META.macroRanges.fatEnergyPct[goal]).toBeLessThanOrEqual(META.macroRanges.fatPctMax);
		}
	});

	it("keeps limits ordered", () => {
		const limits = META.limits;
		expect(limits.ageMin).toBeLessThan(limits.ageMax);
		expect(limits.weightMin).toBeLessThan(limits.weightMax);
		expect(limits.heightMin).toBeLessThan(limits.heightMax);
		expect(limits.bodyFatMin).toBeLessThan(limits.bodyFatMax);
		expect(limits.paceMin).toBeLessThan(limits.paceMax);
		expect(limits.durationMin).toBeLessThan(limits.durationMax);
	});

	it("lists both source families", () => {
		expect(META.sources.map((source) => source.code)).toEqual(["NIN-2017", "USDA-SR-2018"]);
	});
});
