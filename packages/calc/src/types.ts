export type Sex = "male" | "female";
export type Goal = "lose" | "maintain" | "gain";
export type ActivityLevel = "sedentary" | "light" | "moderate" | "very" | "extra";
export type FoodCategory = "protein" | "carb" | "fat" | "mixed";
export type FoodGroup = "protein" | "carb" | "fat" | "vegetable";
export type MealKind = "breakfast" | "main" | "snack";

export interface Nutrition {
	kcal: number;
	protein: number;
	carbs: number;
	fat: number;
}

export interface Food extends Nutrition {
	id: number;
	slug: string;
	nameVi: string;
	nameEn: string | null;
	category: FoodCategory;
	group: FoodGroup;
	servingG: number | null;
	servingLabelVi: string | null;
	servingLabelEn: string | null;
	sourceCode: string;
	sourceUrl: string;
}

export interface RecipeIngredient {
	nameVi: string;
	nameEn: string | null;
	grams: number;
	kcalPer100g: number;
	proteinPer100g: number;
	carbsPer100g: number;
	fatPer100g: number;
	sourceCode: string;
}

export interface Recipe {
	id: number;
	slug: string;
	nameVi: string;
	nameEn: string | null;
	mealKind: MealKind;
	servings: number;
	stepsVi: string;
	stepsEn: string;
	sourceCode: string;
	sourceUrl: string;
	ingredients: RecipeIngredient[];
	perServing: Nutrition;
	total: Nutrition;
}

export interface Profile {
	sex: Sex;
	age: number;
	weightKg: number;
	heightCm: number;
	activity: ActivityLevel;
	bodyFatPct: number | null;
}

export type MacroTargets = Nutrition;

export interface BmrResult {
	mifflin: number;
	harrisBenedict: number;
	katchMcArdle: number | null;
	primary: number;
	primaryMethod: "mifflin" | "katch-mcardle";
}

export interface PlanRow {
	foodSlug: string;
	servings: number;
}

export interface MacroMath {
	proteinGPerKg: Record<Goal, number>;
	fatEnergyPct: Record<Goal, number>;
	fatFloorGPerKg: number;
	atwater: { protein: number; carbs: number; fat: number };
}
