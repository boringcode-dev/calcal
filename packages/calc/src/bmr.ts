import type { BmrResult, Profile, Sex } from "./types";

export interface BasalInput {
	sex: Sex;
	weightKg: number;
	heightCm: number;
	age: number;
}

export function bmrMifflin(input: BasalInput): number {
	const base = 10 * input.weightKg + 6.25 * input.heightCm - 5 * input.age;
	return input.sex === "male" ? base + 5 : base - 161;
}

export function bmrHarrisBenedictRevised(input: BasalInput): number {
	if (input.sex === "male") {
		return 88.362 + 13.397 * input.weightKg + 4.799 * input.heightCm - 5.677 * input.age;
	}
	return 447.593 + 9.247 * input.weightKg + 3.098 * input.heightCm - 4.33 * input.age;
}

export function bmrKatchMcArdle(input: { weightKg: number; bodyFatPct: number }): number {
	const leanBodyMass = input.weightKg * (1 - input.bodyFatPct / 100);
	return 370 + 21.6 * leanBodyMass;
}

export function computeBmr(profile: Profile): BmrResult {
	if (
		profile.bodyFatPct !== null &&
		(!Number.isFinite(profile.bodyFatPct) || profile.bodyFatPct < 0 || profile.bodyFatPct > 100)
	) {
		throw new RangeError("bodyFatPct must be between 0 and 100");
	}

	const mifflin = bmrMifflin(profile);
	const harrisBenedict = bmrHarrisBenedictRevised(profile);
	const katchMcArdle =
		profile.bodyFatPct === null
			? null
			: bmrKatchMcArdle({ weightKg: profile.weightKg, bodyFatPct: profile.bodyFatPct });

	return {
		mifflin,
		harrisBenedict,
		katchMcArdle,
		primary: katchMcArdle ?? mifflin,
		primaryMethod: katchMcArdle === null ? "mifflin" : "katch-mcardle",
	};
}
