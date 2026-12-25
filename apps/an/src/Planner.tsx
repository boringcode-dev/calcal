import { useEffect, useMemo, useState } from "react";
import type { Meta } from "@calcal/api";
import type { Food, FoodGroup, Recipe } from "@calcal/calc";
import { planMeal, suggestRecipeMultiplier, suggestRecipes } from "@calcal/calc";
import { useLang } from "@calcal/i18n";
import { DayDetails } from "./components/day-details";
import { MealCard } from "./components/meal-card";
import type { MealCardActions } from "./components/meal-card";
import { PlanHeader } from "./components/plan-header";
import { PlanPickerDialog } from "./components/plan-picker-dialog";
import { SourcesPanel } from "./components/sources-panel";
import { StructureDialog } from "./components/structure-dialog";
import { TargetDialog, TargetForm } from "./components/target-form";
import {
	ALL_GROUPS,
	applyFoodSelection,
	applyRecipeSelection,
	createPlan,
	dayNutrition,
	defaultTargets,
	equalRatios,
	isRatioValid,
	loadStoredTargets,
	mealNutritionFor,
	mealTarget,
	parseTargets,
	ratioTotal,
	regenerateMeals,
	resizeMeals,
	saveTargets,
	updateMeal,
	usedFoods,
	usedFoodSlugs,
	usedRecipes,
} from "./lib/plan";
import type { PlannerState, PlannerTargets } from "./lib/plan";

const ZERO = { kcal: 0, protein: 0, carbs: 0, fat: 0 };

type NoticeKey = "added";

export function Planner({
	meta,
	foods,
	recipes,
	initialSearch,
}: {
	meta: Meta;
	foods: Food[];
	recipes: Recipe[];
	initialSearch: URLSearchParams;
}) {
	const { t } = useLang();
	const [initial] = useState(() => {
		const hasTargetParams = ["kcal", "protein", "carbs", "fat"].some((key) =>
			initialSearch.has(key),
		);
		const parsed = parseTargets(initialSearch, meta);
		const stored = loadStoredTargets(meta);
		const targets = parsed ?? (hasTargetParams ? null : stored);
		const foodSlug = initialSearch.get("food");
		const mealRaw = initialSearch.get("meal");
		const mealNumber = mealRaw === null ? Number.NaN : Number(mealRaw);
		const mealIndex = Number.isInteger(mealNumber) && mealNumber >= 1 ? mealNumber - 1 : null;
		return {
			targets,
			foodSlug,
			mealIndex,
			fallbackTargets: stored ?? defaultTargets(meta),
		};
	});

	const [state, setState] = useState<PlannerState | null>(() =>
		initial.targets
			? createPlan(
					initial.targets,
					meta,
					foods,
					undefined,
					undefined,
					initial.foodSlug,
					initial.mealIndex,
				)
			: null,
	);
	const [formInitial] = useState<PlannerTargets>(() => initial.targets ?? initial.fallbackTargets);
	const [pendingFood, setPendingFood] = useState<string | null>(() =>
		initial.targets === null ? initial.foodSlug : null,
	);
	const [notice, setNotice] = useState<NoticeKey | null>(() => {
		if (!initial.targets || !initial.foodSlug) {
			return null;
		}
		return foods.some((food) => food.slug === initial.foodSlug) ? "added" : null;
	});
	const [targetDialogOpen, setTargetDialogOpen] = useState(false);
	const [structureOpen, setStructureOpen] = useState(false);
	const [rebuildOpen, setRebuildOpen] = useState(false);
	const [editingMealId, setEditingMealId] = useState<string | null>(null);

	useEffect(() => {
		if (initial.targets) {
			saveTargets(initial.targets);
		}
	}, [initial.targets]);

	useEffect(() => {
		if (!notice) {
			return;
		}
		const timeout = window.setTimeout(() => setNotice(null), 4000);
		return () => window.clearTimeout(timeout);
	}, [notice]);

	const foodsBySlug = useMemo(() => new Map(foods.map((food) => [food.slug, food])), [foods]);
	const recipesBySlug = useMemo(
		() => new Map(recipes.map((recipe) => [recipe.slug, recipe])),
		[recipes],
	);
	const selectedFoodsFor = (slugs: string[]) =>
		slugs.map((slug) => foodsBySlug.get(slug)).filter((food): food is Food => food !== undefined);
	const selectedRecipesFor = (slugs: string[]) =>
		slugs
			.map((slug) => recipesBySlug.get(slug))
			.filter((recipe): recipe is Recipe => recipe !== undefined);

	const handleTargetsSubmit = (targets: PlannerTargets) => {
		const next = createPlan(
			targets,
			meta,
			foods,
			state?.mainCount,
			state?.snackCount,
			pendingFood,
			initial.mealIndex,
		);
		setState(next);
		setTargetDialogOpen(false);
		setEditingMealId(null);
		saveTargets(targets);
		if (pendingFood && foods.some((food) => food.slug === pendingFood)) {
			setNotice("added");
		}
		setPendingFood(null);
	};

	const handleMainCount = (value: number) => {
		if (!state) {
			return;
		}
		setState(resizeMeals(state, value, state.snackCount, foods));
		setEditingMealId(null);
	};

	const handleSnackCount = (value: number) => {
		if (!state) {
			return;
		}
		setState(resizeMeals(state, state.mainCount, value, foods));
		setEditingMealId(null);
	};

	const handleRebuildAuto = () => {
		if (!state) {
			return;
		}
		setState(regenerateMeals(state, foods));
		setEditingMealId(null);
		setRebuildOpen(false);
	};

	const handleRebuildFoods = (slugs: string[]) => {
		if (!state) {
			return;
		}
		const selectedFoods = selectedFoodsFor(slugs);
		if (selectedFoods.length === 0) {
			return;
		}
		const rolled = { ...state, ratios: equalRatios(state.meals.length) };
		setState(applyFoodSelection(rolled, selectedFoods));
		setEditingMealId(null);
		setRebuildOpen(false);
	};

	const handleRebuildRecipes = (slugs: string[]) => {
		if (!state) {
			return;
		}
		const selectedRecipes = selectedRecipesFor(slugs.slice(0, state.meals.length));
		if (selectedRecipes.length === 0) {
			return;
		}
		const rolled = { ...state, ratios: equalRatios(state.meals.length) };
		setState(applyRecipeSelection(rolled, selectedRecipes));
		setEditingMealId(null);
		setRebuildOpen(false);
	};

	const handleRatio = (index: number, value: number) => {
		if (!state) {
			return;
		}
		const safe = Number.isFinite(value) ? value : 0;
		const clamped = Math.min(100, Math.max(0, Math.round(safe * 100) / 100));
		setState({
			...state,
			ratios: state.ratios.map((ratio, ratioIndex) => (ratioIndex === index ? clamped : ratio)),
		});
	};

	const handleGroupToggle = (mealIndex: number, group: FoodGroup, checked: boolean) => {
		if (!state) {
			return;
		}
		setState({
			...state,
			meals: state.meals.map((meal, index) => {
				if (index !== mealIndex) {
					return meal;
				}
				const groups = ALL_GROUPS.filter((candidate) =>
					candidate === group ? checked : meal.groups.includes(candidate),
				);
				const target = mealTarget(state, mealIndex);
				let rows = meal.rows;
				if (checked) {
					const covered = rows.some((row) => foodsBySlug.get(row.foodSlug)?.group === group);
					if (!covered) {
						const added = planMeal({
							target,
							groups: [group],
							foods,
							excludeSlugs: rows.map((row) => row.foodSlug),
						});
						rows = [...rows, ...added];
					}
				}
				return { ...meal, groups, rows };
			}),
		});
	};

	const handleRowFood = (mealIndex: number, rowIndex: number, slug: string) => {
		if (!state) {
			return;
		}
		setState(
			updateMeal(state, mealIndex, (meal) => ({
				...meal,
				rows: meal.rows.map((row, index) =>
					index === rowIndex ? { ...row, foodSlug: slug } : row,
				),
			})),
		);
	};

	const handleRowServings = (mealIndex: number, rowIndex: number, servings: number) => {
		if (!state) {
			return;
		}
		setState(
			updateMeal(state, mealIndex, (meal) => ({
				...meal,
				rows: meal.rows.map((row, index) => (index === rowIndex ? { ...row, servings } : row)),
			})),
		);
	};

	const handleAddRow = (mealIndex: number) => {
		if (!state) {
			return;
		}
		setState(
			updateMeal(state, mealIndex, (meal) => ({
				...meal,
				rows: [...meal.rows, { foodSlug: "", servings: 1 }],
			})),
		);
	};

	const handleRemoveRow = (mealIndex: number, rowIndex: number) => {
		if (!state) {
			return;
		}
		setState(
			updateMeal(state, mealIndex, (meal) => ({
				...meal,
				rows: meal.rows.filter((_, index) => index !== rowIndex),
			})),
		);
	};

	const handleShuffleMeal = (mealIndex: number) => {
		if (!state) {
			return;
		}
		const meal = state.meals[mealIndex];
		if (!meal) {
			return;
		}
		const target = mealTarget(state, mealIndex);
		if (meal.recipe) {
			const suggestions = suggestRecipes({
				target,
				recipes,
				mealKind: meal.kind === "main" ? "main" : "snack",
			});
			const alternatives = suggestions.filter((recipe) => recipe.slug !== meal.recipe?.slug);
			const next = alternatives[0] ?? suggestions[0];
			if (!next) {
				return;
			}
			setState(
				updateMeal(state, mealIndex, (item) => ({
					...item,
					recipe: { slug: next.slug, multiplier: suggestRecipeMultiplier(next, target) },
				})),
			);
			return;
		}
		const otherSlugs = usedFoodSlugs(state.meals.filter((_, index) => index !== mealIndex));
		const currentSlugs = meal.rows.map((row) => row.foodSlug);
		let rows = planMeal({
			target,
			groups: meal.groups,
			foods,
			excludeSlugs: otherSlugs,
			randomize: true,
		});
		if (
			rows.length > 0 &&
			currentSlugs.length > 0 &&
			rows.every((row) => currentSlugs.includes(row.foodSlug))
		) {
			const alternative = planMeal({
				target,
				groups: meal.groups,
				foods,
				excludeSlugs: [...otherSlugs, ...currentSlugs],
				randomize: true,
			});
			if (alternative.length > 0) {
				rows = alternative;
			}
		}
		if (rows.length === 0) {
			return;
		}
		setState(updateMeal(state, mealIndex, (item) => ({ ...item, rows, recipe: null })));
	};

	const handleApplyRecipe = (mealIndex: number, slug: string) => {
		if (!state) {
			return;
		}
		setState(
			updateMeal(state, mealIndex, (meal) => ({
				...meal,
				recipe: { slug, multiplier: 1 },
			})),
		);
	};

	const handleRemoveRecipe = (mealIndex: number) => {
		if (!state) {
			return;
		}
		setState(
			updateMeal(state, mealIndex, (meal) => ({
				...meal,
				recipe: null,
			})),
		);
	};

	const handleMultiplier = (mealIndex: number, value: number) => {
		if (!state) {
			return;
		}
		setState(
			updateMeal(state, mealIndex, (meal) =>
				meal.recipe ? { ...meal, recipe: { ...meal.recipe, multiplier: value } } : meal,
			),
		);
	};

	const mealNames: string[] = [];
	let mainNumber = 0;
	let snackNumber = 0;
	if (state) {
		for (const meal of state.meals) {
			if (meal.kind === "main") {
				mainNumber += 1;
				mealNames.push(`${t.planner.mainMeal} ${mainNumber}`);
			} else {
				snackNumber += 1;
				mealNames.push(`${t.planner.snack} ${snackNumber}`);
			}
		}
	}

	const actual = state ? dayNutrition(state.meals, foods, recipes) : ZERO;
	const totalRatio = state ? ratioTotal(state.ratios) : 0;
	const ratioValid = state ? isRatioValid(state.ratios) : false;
	const planFoods = state ? usedFoods(state.meals, foods) : [];
	const planRecipes = state ? usedRecipes(state.meals, recipes) : [];
	const noticeText = notice === "added" ? t.planner.addedFromLookup : null;

	return (
		<div>
			<div aria-live="polite">
				{noticeText ? (
					<p role="status" className="mt-3 border-l-2 border-accent pl-3 text-sm">
						{noticeText}
					</p>
				) : null}
			</div>

			{!state ? (
				<TargetForm
					initial={formInitial}
					meta={meta}
					submitLabel={t.planner.generate}
					showCancel={false}
					onSubmit={handleTargetsSubmit}
					onCancel={() => undefined}
				/>
			) : null}

			{state ? (
				<>
					<PlanHeader
						targets={state.targets}
						actual={actual}
						meta={meta}
						ratioValid={ratioValid}
						onEditTargets={() => setTargetDialogOpen(true)}
						onOpenStructure={() => setStructureOpen(true)}
						onOpenRebuild={() => setRebuildOpen(true)}
					/>

					<DayDetails meals={state.meals} foods={foods} />

					<div className="mt-5 grid gap-3">
						{state.meals.map((meal, index) => {
							const actions: MealCardActions = {
								toggleGroup: (group, checked) => handleGroupToggle(index, group, checked),
								setRowFood: (rowIndex, slug) => handleRowFood(index, rowIndex, slug),
								setRowServings: (rowIndex, servings) =>
									handleRowServings(index, rowIndex, servings),
								addRow: () => handleAddRow(index),
								removeRow: (rowIndex) => handleRemoveRow(index, rowIndex),
								applyRecipe: (slug) => handleApplyRecipe(index, slug),
								removeRecipe: () => handleRemoveRecipe(index),
								setMultiplier: (value) => handleMultiplier(index, value),
								shuffle: () => handleShuffleMeal(index),
							};
							return (
								<MealCard
									key={meal.id}
									meal={meal}
									mealName={mealNames[index] ?? ""}
									ratio={state.ratios[index] ?? 0}
									target={mealTarget(state, index)}
									actual={mealNutritionFor(meal, foods, recipes)}
									foods={foods}
									recipes={recipes}
									editing={editingMealId === meal.id}
									onToggleEdit={() =>
										setEditingMealId((current) => (current === meal.id ? null : meal.id))
									}
									actions={actions}
								/>
							);
						})}
					</div>

					<SourcesPanel foods={planFoods} recipes={planRecipes} />

					<p className="mt-6 text-xs text-muted">{t.planner.saveHint}</p>

					<TargetDialog
						open={targetDialogOpen}
						initial={state.targets}
						meta={meta}
						onSubmit={handleTargetsSubmit}
						onClose={() => setTargetDialogOpen(false)}
					/>

					<StructureDialog
						open={structureOpen}
						state={state}
						meta={meta}
						mealNames={mealNames}
						total={totalRatio}
						ratioValid={ratioValid}
						onMainCountChange={handleMainCount}
						onSnackCountChange={handleSnackCount}
						onRatioChange={handleRatio}
						onEvenRatios={() => setState({ ...state, ratios: equalRatios(state.meals.length) })}
						onClose={() => setStructureOpen(false)}
					/>

					<PlanPickerDialog
						open={rebuildOpen}
						foods={foods}
						recipes={recipes}
						maxRecipes={state.meals.length}
						usedFoodSlugs={usedFoodSlugs(state.meals)}
						usedRecipeSlugs={usedRecipes(state.meals, recipes)
							.map((recipe) => recipe.slug)
							.slice(0, state.meals.length)}
						onClose={() => setRebuildOpen(false)}
						onAuto={handleRebuildAuto}
						onFoods={handleRebuildFoods}
						onRecipes={handleRebuildRecipes}
					/>
				</>
			) : null}
		</div>
	);
}
