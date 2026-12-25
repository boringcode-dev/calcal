import { useEffect, useState } from "react";
import type { FoodCategory, MealKind } from "@calcal/api";
import { useLang } from "@calcal/i18n";
import {
	ErrorState,
	formatNumber,
	Input,
	Link,
	LoadingState,
	setPageMeta,
	SourceLink,
} from "@calcal/ui";
import { FilterGroup } from "../components/filters";
import { MacroSummary } from "../components/macro-summary";
import { Pagination } from "../components/pagination";
import { useDebouncedValue, useFoods, useRecipes } from "../lib/hooks";

type Tab = "foods" | "recipes";
type CategoryFilter = FoodCategory | "all";
type KindFilter = MealKind | "all";

const FOOD_PAGE_SIZE = 10;
const RECIPE_PAGE_SIZE = 6;

export function BrowsePage({ initialTab }: { initialTab: Tab }) {
	const { t, lang } = useLang();
	const [tab, setTab] = useState<Tab>(initialTab);
	const [query, setQuery] = useState("");
	const debouncedQuery = useDebouncedValue(query, 250);
	const [category, setCategory] = useState<CategoryFilter>("all");
	const [kind, setKind] = useState<KindFilter>("all");
	const [page, setPage] = useState(1);

	const foods = useFoods({
		category: category === "all" ? undefined : category,
		q: debouncedQuery.trim() === "" ? undefined : debouncedQuery.trim(),
	});
	const recipes = useRecipes({
		kind: kind === "all" ? undefined : kind,
		q: debouncedQuery.trim() === "" ? undefined : debouncedQuery.trim(),
	});

	useEffect(() => {
		setPageMeta(t.lookup.title, t.lookup.intro);
	}, [t]);

	const categoryOptions: { value: CategoryFilter; label: string }[] = [
		{ value: "all", label: t.common.all },
		{ value: "protein", label: t.lookup.categories.protein },
		{ value: "carb", label: t.lookup.categories.carb },
		{ value: "fat", label: t.lookup.categories.fat },
		{ value: "mixed", label: t.lookup.categories.mixed },
	];

	const kindOptions: { value: KindFilter; label: string }[] = [
		{ value: "all", label: t.common.all },
		{ value: "breakfast", label: t.lookup.mealKinds.breakfast },
		{ value: "main", label: t.lookup.mealKinds.main },
		{ value: "snack", label: t.lookup.mealKinds.snack },
	];

	const foodItems = foods.status === "ready" ? foods.data : [];
	const recipeItems = recipes.status === "ready" ? recipes.data : [];
	const foodPageCount = Math.max(1, Math.ceil(foodItems.length / FOOD_PAGE_SIZE));
	const recipePageCount = Math.max(1, Math.ceil(recipeItems.length / RECIPE_PAGE_SIZE));
	const pagedFoods = foodItems.slice((page - 1) * FOOD_PAGE_SIZE, page * FOOD_PAGE_SIZE);
	const pagedRecipes = recipeItems.slice((page - 1) * RECIPE_PAGE_SIZE, page * RECIPE_PAGE_SIZE);

	return (
		<div>
			<h1 className="mt-0 text-4xl">{t.lookup.title}</h1>
			<p className="max-w-prose text-muted">{t.lookup.intro}</p>

			<div className="mt-6 max-w-2xl">
				<label htmlFor="lookup-search" className="label-caps">
					{t.common.search}
				</label>
				<Input
					id="lookup-search"
					type="search"
					value={query}
					onChange={(event) => {
						setQuery(event.target.value);
						setPage(1);
					}}
					placeholder={tab === "foods" ? t.lookup.searchFoods : t.lookup.searchRecipes}
					className="mt-1"
				/>
			</div>

			<div className="mt-5 flex flex-wrap items-end justify-between gap-3">
				<FilterGroup
					label={t.lookup.tabsLabel}
					value={tab}
					options={[
						{ value: "foods", label: t.lookup.foodsTab },
						{ value: "recipes", label: t.lookup.recipesTab },
					]}
					onChange={(value) => {
						setTab(value);
						setPage(1);
					}}
				/>
				<FilterGroup
					label={tab === "foods" ? t.lookup.filterCategory : t.lookup.filterKind}
					value={tab === "foods" ? category : kind}
					options={tab === "foods" ? categoryOptions : kindOptions}
					onChange={(value) => {
						if (tab === "foods") {
							setCategory(value as CategoryFilter);
						} else {
							setKind(value as KindFilter);
						}
						setPage(1);
					}}
				/>
			</div>

			{tab === "foods" ? (
				<section aria-labelledby="foods-heading" className="mt-6">
					<h2 id="foods-heading" className="sr-only">
						{t.lookup.foodsTab}
					</h2>
					{foods.status === "loading" ? <LoadingState /> : null}
					{foods.status === "error" ? <ErrorState onRetry={foods.reload} /> : null}
					{foods.status === "ready" ? (
						<>
							<p className="tnum m-0 text-sm text-muted">
								{foodItems.length} {foodItems.length === 1 ? t.common.result : t.common.results}
							</p>
							{foodItems.length === 0 ? (
								<p className="py-8 text-muted">{t.lookup.noFoods}</p>
							) : (
								<ul className="mt-2 divide-y divide-line border-t border-line">
									{pagedFoods.map((food) => {
										const name = lang === "vi" ? food.nameVi : (food.nameEn ?? food.nameVi);
										const alt = lang === "vi" ? food.nameEn : food.nameVi;
										return (
											<li
												key={food.slug}
												className="grid gap-2 py-4 sm:grid-cols-[1fr_auto] sm:items-start"
											>
												<div>
													<Link
														to={`/lookup/foods/${food.slug}`}
														className="font-display text-xl font-semibold text-ink underline-offset-4 hover:underline"
													>
														{name}
													</Link>
													{alt && alt !== name ? (
														<p className="m-0 text-xs text-muted">{alt}</p>
													) : null}
													<p className="tnum mt-1 text-sm">
														{formatNumber(food.kcal)} {t.common.kcal} {t.common.per100g}
													</p>
													<MacroSummary nutrition={food} />
												</div>
												<div className="flex flex-col items-start gap-1 sm:items-end">
													<span className="label-caps">{t.lookup.categories[food.category]}</span>
													<SourceLink code={food.sourceCode} url={food.sourceUrl} />
												</div>
											</li>
										);
									})}
								</ul>
							)}
							<Pagination page={page} pageCount={foodPageCount} onChange={setPage} />
						</>
					) : null}
				</section>
			) : (
				<section aria-labelledby="recipes-heading" className="mt-6">
					<h2 id="recipes-heading" className="sr-only">
						{t.lookup.recipesTab}
					</h2>
					{recipes.status === "loading" ? <LoadingState /> : null}
					{recipes.status === "error" ? <ErrorState onRetry={recipes.reload} /> : null}
					{recipes.status === "ready" ? (
						<>
							<p className="tnum m-0 text-sm text-muted">
								{recipeItems.length} {recipeItems.length === 1 ? t.common.result : t.common.results}
							</p>
							{recipeItems.length === 0 ? (
								<p className="py-8 text-muted">{t.lookup.noRecipes}</p>
							) : (
								<ul className="mt-2 grid gap-3 sm:grid-cols-2">
									{pagedRecipes.map((recipe) => {
										const name = lang === "vi" ? recipe.nameVi : (recipe.nameEn ?? recipe.nameVi);
										const alt = lang === "vi" ? recipe.nameEn : recipe.nameVi;
										return (
											<li key={recipe.slug} className="border border-line bg-surface p-4">
												<div className="flex items-start justify-between gap-2">
													<Link
														to={`/lookup/recipes/${recipe.slug}`}
														className="font-display text-xl font-semibold text-ink underline-offset-4 hover:underline"
													>
														{name}
													</Link>
													<span className="label-caps shrink-0">
														{t.lookup.mealKinds[recipe.mealKind]}
													</span>
												</div>
												{alt && alt !== name ? (
													<p className="m-0 text-xs text-muted">{alt}</p>
												) : null}
												<p className="tnum mt-2 text-sm">
													{formatNumber(recipe.perServing.kcal)} {t.common.kcal}{" "}
													{t.common.perServing}
												</p>
												<MacroSummary nutrition={recipe.perServing} />
												<p className="mt-1 text-xs text-muted">
													{recipe.servings}{" "}
													{recipe.servings === 1 ? t.common.serving : t.common.servings}
												</p>
											</li>
										);
									})}
								</ul>
							)}
							<Pagination page={page} pageCount={recipePageCount} onChange={setPage} />
						</>
					) : null}
				</section>
			)}
		</div>
	);
}
