import { useState } from "react";
import type { Food, FoodGroup, MacroTargets, Nutrition, Recipe } from "@calcal/calc";
import { scaleNutrition, similarFoods, suggestRecipes } from "@calcal/calc";
import { useLang } from "@calcal/i18n";
import { Button, ConfirmDialog, formatNumber, Input, Label, ProgressBar, Switch } from "@calcal/ui";
import { clampMultiplier } from "../lib/plan";
import type { MealState } from "../lib/plan";
import { FoodRow } from "./food-row";

const GROUPS: FoodGroup[] = ["protein", "carb", "fat", "vegetable"];

export interface MealCardActions {
	setRatio: (value: number) => void;
	toggleGroup: (group: FoodGroup, checked: boolean) => void;
	setRowFood: (rowIndex: number, slug: string) => void;
	setRowServings: (rowIndex: number, servings: number) => void;
	addRow: () => void;
	removeRow: (rowIndex: number) => void;
	copyTo: (targetMealId: string) => void;
	fillNext: () => void;
	applyRecipe: (slug: string) => void;
	removeRecipe: () => void;
	setMultiplier: (value: number) => void;
}

export function MealCard({
	meal,
	mealName,
	ratio,
	target,
	actual,
	foods,
	recipes,
	copyOptions,
	hasNext,
	actions,
}: {
	meal: MealState;
	mealName: string;
	ratio: number;
	target: MacroTargets;
	actual: Nutrition;
	foods: Food[];
	recipes: Recipe[];
	copyOptions: { id: string; label: string }[];
	hasNext: boolean;
	actions: MealCardActions;
}) {
	const { t, lang } = useLang();
	const [copyTarget, setCopyTarget] = useState("");
	const [confirmRemove, setConfirmRemove] = useState(false);

	const foodsBySlug = new Map(foods.map((food) => [food.slug, food]));
	const recipeRef = meal.recipe;
	const applied = recipeRef
		? (recipes.find((recipe) => recipe.slug === recipeRef.slug) ?? null)
		: null;
	const scaledRecipe =
		applied && recipeRef ? scaleNutrition(applied.perServing, recipeRef.multiplier) : null;
	const suggestions = applied
		? []
		: suggestRecipes({
				target,
				recipes,
				mealKind: meal.kind === "main" ? "main" : "snack",
			});

	const ratioId = `ratio-${meal.id}`;
	const copyId = `copy-${meal.id}`;
	const groupLabels: Record<FoodGroup, string> = {
		protein: t.planner.groupProtein,
		carb: t.planner.groupCarb,
		fat: t.planner.groupFat,
		vegetable: t.planner.groupVegetable,
	};

	const recipeName = (recipe: Recipe) =>
		lang === "vi" ? recipe.nameVi : (recipe.nameEn ?? recipe.nameVi);

	return (
		<section className="border border-line bg-surface">
			<header className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-paper px-4 py-3">
				<h3 className="m-0 text-xl">{mealName}</h3>
				<div className="flex flex-wrap items-center gap-3">
					<div className="flex items-center gap-1">
						<Label htmlFor={ratioId} className="text-xs">
							{t.planner.ratio}
						</Label>
						<Input
							id={ratioId}
							type="number"
							inputMode="decimal"
							min={0}
							max={100}
							step="0.01"
							value={ratio}
							onChange={(event) => actions.setRatio(Number(event.target.value))}
							className="w-24"
						/>
						<span className="text-sm">%</span>
					</div>
					<p className="tnum m-0 text-xs text-muted">
						{formatNumber(target.kcal)} {t.common.kcal} · {t.planner.target}
					</p>
				</div>
			</header>

			<div className="p-4">
				<fieldset className="m-0 border-0 p-0">
					<legend className="label-caps">{t.planner.groups}</legend>
					<div className="mt-1 flex flex-wrap gap-3">
						{GROUPS.map((group) => (
							<Switch
								key={group}
								id={`group-${meal.id}-${group}`}
								checked={meal.groups.includes(group)}
								onCheckedChange={(checked) => actions.toggleGroup(group, checked)}
							>
								{groupLabels[group]}
							</Switch>
						))}
					</div>
				</fieldset>

				{meal.rows.length === 0 && recipeRef ? null : meal.rows.length === 0 ? (
					<p className="py-3 text-sm text-muted">{t.planner.mealEmpty}</p>
				) : (
					<ul className="mt-2">
						{meal.rows.map((row, rowIndex) => {
							const food = foodsBySlug.get(row.foodSlug);
							return (
								<FoodRow
									key={`${meal.id}-${rowIndex}`}
									row={row}
									rowIndex={rowIndex}
									mealId={meal.id}
									foods={foods}
									foodsBySlug={foodsBySlug}
									similar={food ? similarFoods(food, foods, 3) : []}
									onFoodChange={(slug) => actions.setRowFood(rowIndex, slug)}
									onServingsChange={(servings) => actions.setRowServings(rowIndex, servings)}
									onRemove={() => actions.removeRow(rowIndex)}
								/>
							);
						})}
					</ul>
				)}

				{recipeRef ? null : (
					<div className="mt-2">
						<Button type="button" size="sm" variant="secondary" onClick={actions.addRow}>
							{t.planner.addRow}
						</Button>
					</div>
				)}

				{applied && recipeRef && scaledRecipe ? (
					<div className="mt-4 border border-line bg-paper p-3">
						<div className="flex items-start justify-between gap-2">
							<div>
								<p className="label-caps m-0">{t.planner.recipes}</p>
								<p className="m-0 font-medium">{recipeName(applied)}</p>
							</div>
							<Button
								type="button"
								size="sm"
								variant="ghost"
								onClick={() => setConfirmRemove(true)}
							>
								{t.planner.removeRecipe}
							</Button>
						</div>
						<p className="tnum m-0 mt-1 text-sm">
							{formatNumber(scaledRecipe.kcal)} {t.common.kcal} · {t.common.protein}{" "}
							{formatNumber(scaledRecipe.protein)} g · {t.common.carbs}{" "}
							{formatNumber(scaledRecipe.carbs)} g · {t.common.fat} {formatNumber(scaledRecipe.fat)}{" "}
							g
						</p>
						<div className="mt-2 flex items-center gap-2">
							<span className="text-sm">{t.planner.multiplier}</span>
							<Button
								type="button"
								size="icon"
								variant="secondary"
								aria-label={`${t.planner.multiplier} −`}
								onClick={() => actions.setMultiplier(clampMultiplier(recipeRef.multiplier - 0.5))}
							>
								−
							</Button>
							<span className="tnum w-8 text-center">{recipeRef.multiplier}</span>
							<Button
								type="button"
								size="icon"
								variant="secondary"
								aria-label={`${t.planner.multiplier} +`}
								onClick={() => actions.setMultiplier(clampMultiplier(recipeRef.multiplier + 0.5))}
							>
								+
							</Button>
						</div>
					</div>
				) : suggestions.length > 0 ? (
					<div className="mt-4">
						<p className="label-caps m-0">{t.planner.recipes}</p>
						<p className="m-0 text-xs text-muted">{t.planner.recipesHint}</p>
						<ul className="mt-1">
							{suggestions.map((recipe) => (
								<li
									key={recipe.slug}
									className="flex items-center justify-between gap-2 border-b border-line py-1.5"
								>
									<span>
										<span className="font-medium">{recipeName(recipe)}</span>
										<span className="tnum ml-2 text-xs text-muted">
											{formatNumber(recipe.perServing.kcal)} {t.common.kcal} {t.common.perServing}
										</span>
									</span>
									<Button
										type="button"
										size="sm"
										variant="ghost"
										onClick={() => actions.applyRecipe(recipe.slug)}
									>
										{t.planner.applyRecipe}
									</Button>
								</li>
							))}
						</ul>
					</div>
				) : null}

				<ProgressBar
					value={actual.kcal}
					max={target.kcal}
					label={`${t.planner.progress} — ${t.common.kcal}`}
					valueLabel={`${formatNumber(actual.kcal)} / ${formatNumber(target.kcal)}`}
					className="mt-4"
				/>
				<p className="tnum mt-1 text-xs text-muted">
					{t.common.protein} {formatNumber(actual.protein)} / {formatNumber(target.protein)} g ·{" "}
					{t.common.carbs} {formatNumber(actual.carbs)} / {formatNumber(target.carbs)} g ·{" "}
					{t.common.fat} {formatNumber(actual.fat)} / {formatNumber(target.fat)} g
				</p>

				<div className="mt-4 flex flex-wrap items-center gap-2">
					{hasNext ? (
						<Button
							type="button"
							size="sm"
							variant="secondary"
							title={t.planner.fillNextHint}
							onClick={actions.fillNext}
						>
							{t.planner.fillNext}
						</Button>
					) : null}
					{copyOptions.length > 0 ? (
						<>
							<label htmlFor={copyId} className="sr-only">
								{t.planner.copyTo}
							</label>
							<div className="relative">
								<select
									id={copyId}
									value={copyTarget}
									onChange={(event) => setCopyTarget(event.target.value)}
									className="h-9 appearance-none border border-line bg-surface pl-3 pr-9 text-sm text-ink sm:h-11"
								>
									<option value="">{t.planner.copyTo}</option>
									{copyOptions.map((option) => (
										<option key={option.id} value={option.id}>
											{option.label}
										</option>
									))}
								</select>
								<svg
									width="12"
									height="8"
									viewBox="0 0 12 8"
									fill="none"
									aria-hidden="true"
									className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted"
								>
									<path d="M1 1.5 6 6.5l5-5" stroke="currentColor" strokeWidth="1.5" />
								</svg>
							</div>
							<Button
								type="button"
								size="sm"
								variant="ghost"
								disabled={copyTarget === ""}
								onClick={() => {
									actions.copyTo(copyTarget);
									setCopyTarget("");
								}}
							>
								{t.planner.copyConfirm}
							</Button>
						</>
					) : null}
				</div>
			</div>

			<ConfirmDialog
				open={confirmRemove}
				title={t.planner.removeRecipe}
				description={t.planner.removeRecipeConfirm}
				confirmLabel={t.planner.removeRecipe}
				cancelLabel={t.common.cancel}
				destructive
				onConfirm={() => {
					setConfirmRemove(false);
					actions.removeRecipe();
				}}
				onCancel={() => setConfirmRemove(false)}
			/>
		</section>
	);
}
