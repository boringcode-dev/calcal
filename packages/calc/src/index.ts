export { bmrHarrisBenedictRevised, bmrKatchMcArdle, bmrMifflin, computeBmr } from "./bmr";
export type { BasalInput } from "./bmr";

export { projectComposition, resolveMacroProfile } from "./composition";
export type {
	CompositionPoint,
	CompositionProjection,
	CompositionProjectionInput,
} from "./composition";

export { goalDirection, projectWeight, targetKcal, tdee } from "./energy";
export type { WeightPoint, WeightProjectionInput } from "./energy";
export { computeMacros, minimumFeasibleKcal } from "./macros";
export type { MacroInput, MinimumFeasibleInput } from "./macros";
export {
	allocateFoodsToMeals,
	FAT_SERVING_STEP,
	fillNextMeal,
	foodServingGrams,
	mealNutrition,
	perServingNutrition,
	planMeal,
	SERVING_STEP,
	scaleNutrition,
	servingStepForGroup,
	similarFoods,
	splitBudget,
	suggestRecipeMultiplier,
	suggestRecipes,
} from "./plan";
export type {
	AllocateFoodsToMealsInput,
	FillNextMealInput,
	PlanMealInput,
	SuggestRecipesInput,
} from "./plan";

export { MACRO_PROFILES, WEIGHT_GOALS } from "./types";

export type {
	ActivityLevel,
	FatDirection,
	BmrResult,
	Food,
	FoodCategory,
	FoodGroup,
	MacroMath,
	MacroProfile,
	MacroTargets,
	MealKind,
	Nutrition,
	PlanRow,
	Profile,
	Recipe,
	RecipeIngredient,
	Sex,
	WeightGoal,
} from "./types";
