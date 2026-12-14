import { useEffect, useMemo, useState } from "react";
import type { Meta } from "@calcal/api";
import type { Food, FoodGroup, Recipe } from "@calcal/calc";
import { fillNextMeal, planMeal } from "@calcal/calc";
import { useLang } from "@calcal/i18n";
import { ConfirmDialog } from "@calcal/ui";
import { DaySummary } from "./components/day-summary";
import { MealCard } from "./components/meal-card";
import type { MealCardActions } from "./components/meal-card";
import { SourcesPanel } from "./components/sources-panel";
import { StructureBar } from "./components/structure-bar";
import { TargetBar } from "./components/target-bar";
import { TargetForm } from "./components/target-form";
import {
	ALL_GROUPS,
	createPlan,
	dayNutrition,
	defaultTargets,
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

type NoticeKey = "added" | "copied" | "filled" | "noCandidates";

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
	const [showForm, setShowForm] = useState(() => initial.targets === null);
	const [formInitial, setFormInitial] = useState<PlannerTargets>(
		() => initial.targets ?? initial.fallbackTargets,
	);
	const [pendingFood, setPendingFood] = useState<string | null>(() =>
		initial.targets === null ? initial.foodSlug : null,
	);
	const [notice, setNotice] = useState<NoticeKey | null>(() => {
		if (!initial.targets || !initial.foodSlug) {
			return null;
		}
		return foods.some((food) => food.slug === initial.foodSlug) ? "added" : null;
	});
	const [confirmRebuild, setConfirmRebuild] = useState(false);

	useEffect(() => {
		if (initial.targets) {
			saveTargets(initial.targets);
		}
	}, [initial.targets]);

	const foodsBySlug = useMemo(() => new Map(foods.map((food) => [food.slug, food])), [foods]);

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
		setShowForm(false);
		setFormInitial(targets);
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
	};

	const handleSnackCount = (value: number) => {
		if (!state) {
			return;
		}
		setState(resizeMeals(state, state.mainCount, value, foods));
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
				if (meal.recipe) {
					return {
						...meal,
						groups,
						recipe: null,
						rows: planMeal({ target, groups, foods }),
					};
				}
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

	const handleCopy = (sourceIndex: number, targetId: string) => {
		if (!state) {
			return;
		}
		const source = state.meals[sourceIndex];
		const targetIndex = state.meals.findIndex((meal) => meal.id === targetId);
		if (!source || targetIndex < 0) {
			return;
		}
		setState({
			...state,
			meals: state.meals.map((meal, index) =>
				index === targetIndex
					? {
							...meal,
							groups: [...source.groups],
							rows: source.rows.map((row) => ({ ...row })),
							recipe: source.recipe ? { ...source.recipe } : null,
						}
					: meal,
			),
		});
		setNotice("copied");
	};

	const handleFillNext = (index: number) => {
		if (!state) {
			return;
		}
		const nextIndex = index + 1;
		const next = state.meals[nextIndex];
		if (!next) {
			return;
		}
		const rows = fillNextMeal({
			target: mealTarget(state, nextIndex),
			groups: next.groups,
			foods,
			excludeSlugs: usedFoodSlugs(state.meals),
		});
		if (rows.length === 0) {
			setNotice("noCandidates");
			return;
		}
		setState({
			...state,
			meals: state.meals.map((meal, mealIndex) =>
				mealIndex === nextIndex ? { ...meal, rows, recipe: null } : meal,
			),
		});
		setNotice("filled");
	};

	const handleApplyRecipe = (mealIndex: number, slug: string) => {
		if (!state) {
			return;
		}
		setState(
			updateMeal(state, mealIndex, (meal) => ({
				...meal,
				rows: [],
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
	const noticeText =
		notice === "added"
			? t.planner.addedFromLookup
			: notice === "copied"
				? t.planner.copyDone
				: notice === "filled"
					? t.planner.filledNext
					: notice === "noCandidates"
						? t.planner.noCandidates
						: null;

	return (
		<div>
			<div aria-live="polite">
				{noticeText ? (
					<p role="status" className="mt-3 border-l-2 border-accent pl-3 text-sm">
						{noticeText}
					</p>
				) : null}
			</div>

			{showForm || !state ? (
				<TargetForm
					initial={formInitial}
					meta={meta}
					submitLabel={state ? t.planner.saveTargets : t.planner.generate}
					showCancel={state !== null}
					onSubmit={handleTargetsSubmit}
					onCancel={() => setShowForm(false)}
				/>
			) : null}

			{state && !showForm ? (
				<>
					<TargetBar
						targets={state.targets}
						onEdit={() => {
							setFormInitial(state.targets);
							setShowForm(true);
						}}
					/>

					<StructureBar
						state={state}
						meta={meta}
						total={totalRatio}
						ratioValid={ratioValid}
						onMainCountChange={handleMainCount}
						onSnackCountChange={handleSnackCount}
						onRegenerate={() => setConfirmRebuild(true)}
					/>

					<DaySummary
						targets={state.targets}
						actual={actual}
						meals={state.meals}
						foods={foods}
						meta={meta}
					/>

					<div className="mt-6 grid gap-5">
						{state.meals.map((meal, index) => {
							const actions: MealCardActions = {
								setRatio: (value) => handleRatio(index, value),
								toggleGroup: (group, checked) => handleGroupToggle(index, group, checked),
								setRowFood: (rowIndex, slug) => handleRowFood(index, rowIndex, slug),
								setRowServings: (rowIndex, servings) =>
									handleRowServings(index, rowIndex, servings),
								addRow: () => handleAddRow(index),
								removeRow: (rowIndex) => handleRemoveRow(index, rowIndex),
								copyTo: (targetId) => handleCopy(index, targetId),
								fillNext: () => handleFillNext(index),
								applyRecipe: (slug) => handleApplyRecipe(index, slug),
								removeRecipe: () => handleRemoveRecipe(index),
								setMultiplier: (value) => handleMultiplier(index, value),
							};
							const copyOptions = state.meals.flatMap((other, otherIndex) =>
								otherIndex === index ? [] : [{ id: other.id, label: mealNames[otherIndex] ?? "" }],
							);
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
									copyOptions={copyOptions}
									hasNext={index < state.meals.length - 1}
									actions={actions}
								/>
							);
						})}
					</div>

					<SourcesPanel foods={planFoods} recipes={planRecipes} />

					<p className="mt-6 text-xs text-muted">{t.planner.saveHint}</p>
				</>
			) : null}

			<ConfirmDialog
				open={confirmRebuild}
				title={t.planner.regenerate}
				description={t.planner.regenerateConfirm}
				confirmLabel={t.planner.regenerate}
				cancelLabel={t.common.cancel}
				destructive
				onConfirm={() => {
					if (state) {
						setState(regenerateMeals(state, foods));
					}
					setConfirmRebuild(false);
				}}
				onCancel={() => setConfirmRebuild(false)}
			/>
		</div>
	);
}
