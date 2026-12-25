import { useEffect } from "react";
import { ApiError } from "@calcal/api";
import { useLang } from "@calcal/i18n";
import {
	ErrorState,
	formatNumber,
	Link,
	LoadingState,
	NutritionTable,
	setPageMeta,
	SourceLink,
	Stat,
} from "@calcal/ui";
import { useRecipe } from "../lib/hooks";
import { sourceUrlForCode } from "../lib/sources";

export function RecipePage({ slug }: { slug: string }) {
	const { t, lang } = useLang();
	const state = useRecipe(slug);

	useEffect(() => {
		if (state.status !== "ready") {
			return;
		}
		const recipe = state.data;
		const name = lang === "vi" ? recipe.nameVi : (recipe.nameEn ?? recipe.nameVi);
		setPageMeta(
			`${name} - ${formatNumber(recipe.perServing.kcal)} ${t.common.kcal} ${t.common.perServing} | CalCal`,
			`${name}: ${formatNumber(recipe.perServing.protein)} g ${t.common.protein}, ${formatNumber(
				recipe.perServing.carbs,
			)} g ${t.common.carbs}, ${formatNumber(recipe.perServing.fat)} g ${t.common.fat} ${t.common.perServing}.`,
		);
	}, [state, lang, t]);

	if (state.status === "loading") {
		return <LoadingState />;
	}

	if (state.status === "error") {
		if (state.error instanceof ApiError && state.error.status === 404) {
			return (
				<div>
					<h1 className="mt-0 text-3xl">{t.lookup.notFound}</h1>
					<Link to="/lookup/" className="text-accent underline underline-offset-4">
						{t.lookup.backHome}
					</Link>
				</div>
			);
		}
		return <ErrorState onRetry={state.reload} />;
	}

	const recipe = state.data;
	const name = lang === "vi" ? recipe.nameVi : (recipe.nameEn ?? recipe.nameVi);
	const altName = lang === "vi" ? recipe.nameEn : recipe.nameVi;
	const steps = (lang === "vi" ? recipe.stepsVi : recipe.stepsEn)
		.split("\n")
		.map((step) => step.trim())
		.filter((step) => step.length > 0);

	const perServingRows = [
		{ label: t.common.kcal, value: recipe.perServing.kcal, unit: t.common.kcal, emphasis: true },
		{ label: t.common.protein, value: recipe.perServing.protein, unit: "g" },
		{ label: t.common.carbs, value: recipe.perServing.carbs, unit: "g" },
		{ label: t.common.fat, value: recipe.perServing.fat, unit: "g" },
	];

	const totalRows = [
		{ label: t.common.kcal, value: recipe.total.kcal, unit: t.common.kcal, emphasis: true },
		{ label: t.common.protein, value: recipe.total.protein, unit: "g" },
		{ label: t.common.carbs, value: recipe.total.carbs, unit: "g" },
		{ label: t.common.fat, value: recipe.total.fat, unit: "g" },
	];

	return (
		<article>
			<Link to="/lookup/?tab=recipes" className="text-sm text-muted underline underline-offset-4">
				← {t.lookup.backToRecipes}
			</Link>
			<header className="mt-3 border-b-2 border-ink pb-4">
				<p className="label-caps m-0">{t.lookup.mealKinds[recipe.mealKind]}</p>
				<h1 className="mt-1 text-4xl">{name}</h1>
				{altName && altName !== name ? <p className="mt-1 text-muted">{altName}</p> : null}
				<p className="mt-1 text-sm text-muted">
					{recipe.servings} {recipe.servings === 1 ? t.common.serving : t.common.servings}
				</p>
			</header>

			<div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
				<Stat
					label={t.common.kcal}
					value={formatNumber(recipe.perServing.kcal)}
					unit={t.common.kcal}
					note={t.common.perServing}
				/>
				<Stat label={t.common.protein} value={formatNumber(recipe.perServing.protein)} unit="g" />
				<Stat label={t.common.carbs} value={formatNumber(recipe.perServing.carbs)} unit="g" />
				<Stat label={t.common.fat} value={formatNumber(recipe.perServing.fat)} unit="g" />
			</div>

			<div className="mt-8 grid gap-8 sm:grid-cols-2">
				<section aria-labelledby="recipe-serving-heading">
					<h2 id="recipe-serving-heading" className="text-xl">
						{t.lookup.nutrition} - {t.common.perServing}
					</h2>
					<NutritionTable rows={perServingRows} ariaLabel={`${name} ${t.common.perServing}`} />
					<p className="mt-2 text-xs text-muted">{t.lookup.perServingNote}</p>
				</section>
				<section aria-labelledby="recipe-total-heading">
					<h2 id="recipe-total-heading" className="text-xl">
						{t.lookup.nutrition} - {t.lookup.totalRecipe}
					</h2>
					<NutritionTable rows={totalRows} ariaLabel={`${name} ${t.lookup.totalRecipe}`} />
				</section>
			</div>

			<section className="mt-10" aria-labelledby="ingredients-heading">
				<h2 id="ingredients-heading" className="text-2xl">
					{t.lookup.ingredients}
				</h2>
				<table className="mt-2 w-full border-collapse text-sm">
					<thead>
						<tr className="border-b-2 border-ink text-left">
							<th scope="col" className="py-2 pr-3 font-semibold">
								{t.lookup.ingredient}
							</th>
							<th scope="col" className="py-2 pr-3 text-right font-semibold">
								{t.lookup.amount}
							</th>
							<th scope="col" className="py-2 pr-3 text-right font-semibold">
								{t.common.kcal} {t.common.per100g}
							</th>
							<th scope="col" className="py-2 text-right font-semibold">
								{t.lookup.code}
							</th>
						</tr>
					</thead>
					<tbody>
						{recipe.ingredients.map((ingredient, index) => {
							const ingredientName =
								lang === "vi" ? ingredient.nameVi : (ingredient.nameEn ?? ingredient.nameVi);
							return (
								<tr key={`${ingredient.nameVi}-${index}`} className="border-b border-line">
									<td className="py-2 pr-3">{ingredientName}</td>
									<td className="tnum py-2 pr-3 text-right">{formatNumber(ingredient.grams)} g</td>
									<td className="tnum py-2 pr-3 text-right">
										{formatNumber(ingredient.kcalPer100g)}
									</td>
									<td className="py-2 text-right">
										<SourceLink
											code={ingredient.sourceCode}
											url={sourceUrlForCode(ingredient.sourceCode)}
										/>
									</td>
								</tr>
							);
						})}
					</tbody>
				</table>
			</section>

			<section className="mt-10" aria-labelledby="steps-heading">
				<h2 id="steps-heading" className="text-2xl">
					{t.lookup.steps}
				</h2>
				<ol className="mt-2 grid list-decimal gap-2 pl-5">
					{steps.map((step, index) => (
						<li key={`${index}-${step.slice(0, 12)}`}>{step}</li>
					))}
				</ol>
			</section>

			<section className="mt-8 border-t border-line pt-4">
				<p className="m-0 text-sm text-muted">{t.common.source}</p>
				<SourceLink code={recipe.sourceCode} url={recipe.sourceUrl} />
			</section>

			<p className="mt-6 text-xs text-muted">{t.common.estimate}</p>
		</article>
	);
}
