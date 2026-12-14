import type { Food, Recipe } from "@calcal/calc";
import { useLang } from "@calcal/i18n";
import { lookupFoodUrl, lookupRecipeUrl, SourceLink } from "@calcal/ui";

export function SourcesPanel({ foods, recipes }: { foods: Food[]; recipes: Recipe[] }) {
	const { t, lang } = useLang();
	if (foods.length === 0 && recipes.length === 0) {
		return null;
	}
	return (
		<section className="mt-8 border-t border-line pt-4">
			<h2 className="text-xl">{t.planner.sourcesTitle}</h2>
			<p className="m-0 text-sm text-muted">{t.planner.sourcesHint}</p>
			<ul className="mt-3 grid gap-2 sm:grid-cols-2">
				{foods.map((food) => (
					<li
						key={food.slug}
						className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-1"
					>
						<a href={lookupFoodUrl(food.slug)} className="text-ink underline underline-offset-4">
							{lang === "vi" ? food.nameVi : (food.nameEn ?? food.nameVi)}
						</a>
						<SourceLink code={food.sourceCode} url={food.sourceUrl} />
					</li>
				))}
				{recipes.map((recipe) => (
					<li
						key={recipe.slug}
						className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-1"
					>
						<a
							href={lookupRecipeUrl(recipe.slug)}
							className="text-ink underline underline-offset-4"
						>
							{lang === "vi" ? recipe.nameVi : (recipe.nameEn ?? recipe.nameVi)}
						</a>
						<SourceLink code={recipe.sourceCode} url={recipe.sourceUrl} />
					</li>
				))}
			</ul>
		</section>
	);
}
