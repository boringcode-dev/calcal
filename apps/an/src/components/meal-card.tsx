import { useState } from "react";
import type { Food, FoodGroup, MacroTargets, Nutrition, Recipe } from "@calcal/calc";
import { scaleNutrition, similarFoods } from "@calcal/calc";
import { useLang } from "@calcal/i18n";
import { Button, cn, ConfirmDialog, formatNumber, ProgressBar, Switch } from "@calcal/ui";
import { clampMultiplier } from "../lib/plan";
import type { MealState } from "../lib/plan";
import { FoodRow } from "./food-row";

const GROUPS: FoodGroup[] = ["protein", "carb", "fat", "vegetable"];

export interface MealCardActions {
	toggleGroup: (group: FoodGroup, checked: boolean) => void;
	setRowFood: (rowIndex: number, slug: string) => void;
	setRowServings: (rowIndex: number, servings: number) => void;
	addRow: () => void;
	removeRow: (rowIndex: number) => void;
	applyRecipe: (slug: string) => void;
	removeRecipe: () => void;
	setMultiplier: (value: number) => void;
	shuffle: () => void;
}

export function MealCard({
	meal,
	mealName,
	ratio,
	target,
	actual,
	foods,
	recipes,
	editing,
	onToggleEdit,
	actions,
}: {
	meal: MealState;
	mealName: string;
	ratio: number;
	target: MacroTargets;
	actual: Nutrition;
	foods: Food[];
	recipes: Recipe[];
	editing: boolean;
	onToggleEdit: () => void;
	actions: MealCardActions;
}) {
	const { t, lang } = useLang();
	const [confirmRemove, setConfirmRemove] = useState(false);

	const foodsBySlug = new Map(foods.map((food) => [food.slug, food]));
	const recipeRef = meal.recipe;
	const applied = recipeRef
		? (recipes.find((recipe) => recipe.slug === recipeRef.slug) ?? null)
		: null;
	const scaledRecipe =
		applied && recipeRef ? scaleNutrition(applied.perServing, recipeRef.multiplier) : null;
	const recipeSelectId = `recipe-${meal.id}`;
	const groupLabels: Record<FoodGroup, string> = {
		protein: t.planner.groupProtein,
		carb: t.planner.groupCarb,
		fat: t.planner.groupFat,
		vegetable: t.planner.groupVegetable,
	};
	const foodName = (food: Food) => (lang === "vi" ? food.nameVi : (food.nameEn ?? food.nameVi));
	const recipeName = (recipe: Recipe) =>
		lang === "vi" ? recipe.nameVi : (recipe.nameEn ?? recipe.nameVi);
	const recipeOptions = recipes.slice().sort((a, b) => {
		const aFits = meal.kind === "snack" ? a.mealKind === "snack" : a.mealKind !== "snack";
		const bFits = meal.kind === "snack" ? b.mealKind === "snack" : b.mealKind !== "snack";
		return Number(bFits) - Number(aFits) || recipeName(a).localeCompare(recipeName(b));
	});

	return (
		<section className={cn("border border-line bg-surface", editing && "border-ink")}>
			<header className="flex flex-wrap items-start justify-between gap-3 px-4 py-3">
				<div>
					<h3 className="m-0 text-xl">{mealName}</h3>
					<p className="tnum m-0 mt-1 text-xs text-muted">
						{formatNumber(ratio)}% · {formatNumber(actual.kcal)} / {formatNumber(target.kcal)}{" "}
						{t.common.kcal}
					</p>
				</div>
				<div className="flex flex-wrap items-center gap-2">
					<Button type="button" variant="ghost" size="sm" onClick={actions.shuffle}>
						{t.planner.shuffleMeal}
					</Button>
					<Button
						type="button"
						variant={editing ? "primary" : "secondary"}
						size="sm"
						onClick={onToggleEdit}
					>
						{editing ? t.planner.done : t.common.edit}
					</Button>
				</div>
			</header>

			{!editing ? (
				<div className="px-4 pb-4">
					{applied && recipeRef ? (
						<p className="m-0 text-sm">
							<span className="font-medium">{recipeName(applied)}</span>
							<span className="tnum ml-2 text-muted">
								{recipeRef.multiplier}× ·{" "}
								{formatNumber(scaledRecipe?.kcal ?? applied.perServing.kcal)} {t.common.kcal}
							</span>
						</p>
					) : null}
					{meal.rows.length > 0 ? (
						<ul className="grid gap-1 text-sm first:mt-0 [&:not(:first-child)]:mt-2">
							{meal.rows.map((row) => {
								const food = foodsBySlug.get(row.foodSlug);
								return (
									<li key={row.foodSlug} className="flex items-baseline justify-between gap-3">
										<span>{food ? foodName(food) : row.foodSlug}</span>
										<span className="tnum shrink-0 text-muted">
											{formatNumber(row.servings)}{" "}
											{row.servings === 1 ? t.common.serving : t.common.servings}
										</span>
									</li>
								);
							})}
						</ul>
					) : null}
					{(!recipeRef || !applied) && meal.rows.length === 0 ? (
						<p className="m-0 py-2 text-sm text-muted">{t.planner.mealEmpty}</p>
					) : null}
				</div>
			) : (
				<div className="border-t border-line p-4">
					<details>
						<summary className="label-caps cursor-pointer">{t.planner.groups}</summary>
						<div className="mt-2 flex flex-wrap gap-3">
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
					</details>

					{applied && recipeRef && scaledRecipe ? (
						<div className="mt-4">
							<p className="label-caps m-0">{t.planner.recipe}</p>
							<div className="mt-1 border-b border-line py-3">
								<div className="grid grid-cols-[1fr_auto] gap-2 sm:grid-cols-[1fr_auto_auto] sm:items-start">
									<div className="col-span-2 sm:col-span-1">
										<label htmlFor={recipeSelectId} className="sr-only">
											{t.planner.changeRecipe}
										</label>
										<div className="relative">
											<select
												id={recipeSelectId}
												value={recipeRef.slug}
												onChange={(event) => actions.applyRecipe(event.target.value)}
												className="h-9 w-full appearance-none border border-line bg-surface pl-3 pr-10 text-base text-ink sm:h-11"
											>
												{recipeOptions.map((recipe) => (
													<option key={recipe.slug} value={recipe.slug}>
														{recipeName(recipe)} · {formatNumber(recipe.perServing.kcal)}{" "}
														{t.common.kcal}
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
										<p className="tnum mt-1 text-xs text-muted">
											{formatNumber(scaledRecipe.kcal)} {t.common.kcal} · {t.common.protein}{" "}
											{formatNumber(scaledRecipe.protein)} g · {t.common.carbs}{" "}
											{formatNumber(scaledRecipe.carbs)} g · {t.common.fat}{" "}
											{formatNumber(scaledRecipe.fat)} g
										</p>
									</div>
									<div className="flex items-center gap-1">
										<Button
											type="button"
											size="icon"
											variant="secondary"
											aria-label={`${t.planner.multiplier} −`}
											onClick={() =>
												actions.setMultiplier(clampMultiplier(recipeRef.multiplier - 0.5))
											}
										>
											−
										</Button>
										<span className="tnum w-10 text-center">{recipeRef.multiplier}</span>
										<Button
											type="button"
											size="icon"
											variant="secondary"
											aria-label={`${t.planner.multiplier} +`}
											onClick={() =>
												actions.setMultiplier(clampMultiplier(recipeRef.multiplier + 0.5))
											}
										>
											+
										</Button>
										<span className="text-xs text-muted">{t.planner.recipeServings}</span>
									</div>
									<Button
										type="button"
										size="icon"
										variant="ghost"
										aria-label={t.planner.removeRecipe}
										onClick={() => setConfirmRemove(true)}
									>
										×
									</Button>
								</div>
							</div>
						</div>
					) : (
						<div className="mt-4">
							<label htmlFor={recipeSelectId} className="label-caps block">
								{t.planner.recipe}
							</label>
							<div className="relative mt-1">
								<select
									id={recipeSelectId}
									value=""
									onChange={(event) => {
										if (event.target.value !== "") {
											actions.applyRecipe(event.target.value);
										}
									}}
									className="h-9 w-full appearance-none border border-line bg-surface pl-3 pr-9 text-sm text-ink sm:h-11"
								>
									<option value="">{t.planner.addRecipe}</option>
									{recipeOptions.map((recipe) => (
										<option key={recipe.slug} value={recipe.slug}>
											{recipeName(recipe)} · {formatNumber(recipe.perServing.kcal)} {t.common.kcal}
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
						</div>
					)}

					<div className="mt-4">
						<p className="label-caps m-0">{t.planner.rows}</p>
						{meal.rows.length === 0 ? (
							recipeRef ? null : (
								<p className="py-2 text-sm text-muted">{t.planner.mealEmpty}</p>
							)
						) : (
							<ul className="mt-1">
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
						<div className="mt-2">
							<Button type="button" size="sm" variant="secondary" onClick={actions.addRow}>
								{t.planner.addRow}
							</Button>
						</div>
					</div>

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
				</div>
			)}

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
