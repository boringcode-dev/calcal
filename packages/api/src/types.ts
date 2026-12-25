import type { ActivityLevel, MacroProfile, Sex, WeightGoal } from "@calcal/calc";
import type {
	Food,
	FoodCategory,
	FoodGroup,
	MealKind,
	Nutrition,
	Recipe,
	RecipeIngredient,
} from "@calcal/calc";

export type {
	ActivityLevel,
	Food,
	FoodCategory,
	FoodGroup,
	MacroProfile,
	MealKind,
	Nutrition,
	Recipe,
	RecipeIngredient,
	Sex,
	WeightGoal,
};

export interface ActivityFactor {
	id: ActivityLevel;
	factor: number;
}

export interface FormulaCitation {
	id:
		| "mifflin"
		| "harris-benedict"
		| "katch-mcardle"
		| "tdee"
		| "energy-balance"
		| "protein"
		| "fat"
		| "recomp";
	name: string;
	citation: string;
	url: string;
}

export interface MacroRanges {
	proteinGPerKg: Record<MacroProfile, number>;
	fatEnergyPct: Record<MacroProfile, number>;
	fatFloorGPerKg: number;
	fatPctMin: number;
	fatPctMax: number;
}

export interface EnergyConstants {
	kcalPerKgFat: number;
	proteinKcalPerG: number;
	carbsKcalPerG: number;
	fatKcalPerG: number;
}

export interface MealPlanConstants {
	defaultMeals: number;
	minMeals: number;
	maxMeals: number;
	defaultSnacks: number;
	minSnacks: number;
	maxSnacks: number;
	servingStep: number;
}

export interface ProfileDefaults {
	sex: Sex;
	age: number;
	weightKg: number;
	heightCm: number;
	activity: ActivityLevel;
	goal: WeightGoal;
	paceKgPerWeek: number;
	durationWeeks: number;
}

export interface ProfileLimits {
	ageMin: number;
	ageMax: number;
	weightMin: number;
	weightMax: number;
	heightMin: number;
	heightMax: number;
	bodyFatMin: number;
	bodyFatMax: number;
	paceMin: number;
	paceMax: number;
	durationMin: number;
	durationMax: number;
	queryMax: number;
	mealRatioTotal: number;
	targetKcalMin: number;
	targetKcalMax: number;
	macroMaxG: number;
}

export interface SourceFamily {
	code: string;
	family: string;
	label: string;
	url: string;
}

export interface Meta {
	activityFactors: ActivityFactor[];
	formulas: FormulaCitation[];
	macroRanges: MacroRanges;
	energy: EnergyConstants;
	mealPlan: MealPlanConstants;
	defaults: ProfileDefaults;
	limits: ProfileLimits;
	sources: SourceFamily[];
}

export interface ProblemDetails {
	type: string;
	title: string;
	status: number;
	detail: string;
}

export interface FoodListResponse {
	foods: Food[];
}

export interface RecipeListResponse {
	recipes: Recipe[];
}
