export { bmrHarrisBenedictRevised, bmrKatchMcArdle, bmrMifflin, computeBmr } from "./bmr";
export type { BasalInput } from "./bmr";

export { projectWeight, targetKcal, tdee } from "./energy";
export type { WeightPoint, WeightProjectionInput } from "./energy";
export { computeMacros, minimumFeasibleKcal } from "./macros";
export type { MacroInput, MinimumFeasibleInput } from "./macros";
export {
	fillNextMeal,
	foodServingGrams,
	mealNutrition,
	perServingNutrition,
	planMeal,
	scaleNutrition,
	similarFoods,
	splitBudget,
	suggestRecipes,
} from "./plan";
export type { FillNextMealInput, PlanMealInput, SuggestRecipesInput } from "./plan";

export type {
	ActivityLevel,
	BmrResult,
	Food,
	FoodCategory,
	FoodGroup,
	Goal,
	MacroMath,
	MacroTargets,
	MealKind,
	Nutrition,
	PlanRow,
	Profile,
	Recipe,
	RecipeIngredient,
	Sex,
} from "./types";
