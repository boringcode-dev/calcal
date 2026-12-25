import { useEffect } from "react";
import type { Food, Recipe } from "@calcal/api";
import { useLang } from "@calcal/i18n";
import { ErrorState, Link, LoadingState, setPageMeta, SourceLink } from "@calcal/ui";
import { useFoods, useMeta, useRecipes } from "../lib/hooks";
import { sourceFamilyForCode, sourceUrlForCode } from "../lib/sources";

interface CodeUsage {
	code: string;
	count: number;
	example: string;
}

function collectFoodCodes(foods: Food[]): CodeUsage[] {
	const map = new Map<string, { count: number; example: string }>();
	for (const food of foods) {
		const current = map.get(food.sourceCode);
		if (current) {
			current.count += 1;
		} else {
			map.set(food.sourceCode, { count: 1, example: food.nameVi });
		}
	}
	return [...map.entries()]
		.map(([code, value]) => ({ code, ...value }))
		.sort((a, b) => a.code.localeCompare(b.code));
}

function collectIngredientCodes(recipes: Recipe[]): CodeUsage[] {
	const map = new Map<string, { count: number; example: string }>();
	for (const recipe of recipes) {
		for (const ingredient of recipe.ingredients) {
			const current = map.get(ingredient.sourceCode);
			if (current) {
				current.count += 1;
			} else {
				map.set(ingredient.sourceCode, { count: 1, example: ingredient.nameVi });
			}
		}
	}
	return [...map.entries()]
		.map(([code, value]) => ({ code, ...value }))
		.sort((a, b) => a.code.localeCompare(b.code));
}

function CodeTable({ title, rows }: { title: string; rows: CodeUsage[] }) {
	const { t } = useLang();
	return (
		<section className="mt-8">
			<h2 className="text-2xl">{title}</h2>
			<table className="mt-2 w-full border-collapse text-sm">
				<thead>
					<tr className="border-b-2 border-ink text-left">
						<th scope="col" className="py-2 pr-3 font-semibold">
							{t.lookup.sourceCode}
						</th>
						<th scope="col" className="py-2 pr-3 font-semibold">
							{t.lookup.family}
						</th>
						<th scope="col" className="py-2 pr-3 text-right font-semibold">
							{t.lookup.rows}
						</th>
						<th scope="col" className="py-2 font-semibold">
							{t.common.source}
						</th>
					</tr>
				</thead>
				<tbody>
					{rows.map((row) => (
						<tr key={row.code} className="border-b border-line">
							<td className="py-2 pr-3 font-mono text-xs">{row.code}</td>
							<td className="py-2 pr-3">{sourceFamilyForCode(row.code)}</td>
							<td className="tnum py-2 pr-3 text-right">{row.count}</td>
							<td className="py-2">
								<SourceLink code={row.example} url={sourceUrlForCode(row.code)} />
							</td>
						</tr>
					))}
				</tbody>
			</table>
		</section>
	);
}

export function SourcesPage() {
	const { t } = useLang();
	const meta = useMeta();
	const foods = useFoods({});
	const recipes = useRecipes({});

	useEffect(() => {
		setPageMeta(`${t.lookup.sourcesTitle} | CalCal`, t.lookup.sourcesIntro);
	}, [t]);

	if (meta.status === "loading" || foods.status === "loading" || recipes.status === "loading") {
		return <LoadingState />;
	}

	if (meta.status === "error" || foods.status === "error" || recipes.status === "error") {
		return (
			<ErrorState
				onRetry={() => {
					meta.reload();
					foods.reload();
					recipes.reload();
				}}
			/>
		);
	}

	const foodCodes = collectFoodCodes(foods.data);
	const ingredientCodes = collectIngredientCodes(recipes.data);

	return (
		<div>
			<Link to="/lookup/" className="text-sm text-muted underline underline-offset-4">
				← {t.lookup.backHome}
			</Link>
			<h1 className="mt-3 text-4xl">{t.lookup.sourcesTitle}</h1>
			<p className="max-w-prose text-muted">{t.lookup.sourcesIntro}</p>

			<section className="mt-6" aria-labelledby="families-heading">
				<h2 id="families-heading" className="text-2xl">
					{t.lookup.family}
				</h2>
				<ul className="mt-2 grid gap-3 sm:grid-cols-2">
					{meta.data.sources.map((source) => (
						<li key={source.code} className="border border-line bg-surface p-4">
							<p className="label-caps m-0">{source.code}</p>
							<p className="mt-1 font-medium">{source.label}</p>
							<a
								href={source.url}
								target="_blank"
								rel="noreferrer"
								className="mt-2 inline-block text-sm text-accent underline underline-offset-4"
							>
								{t.lookup.openSource} ↗
							</a>
						</li>
					))}
				</ul>
			</section>

			<CodeTable title={t.lookup.foodSourcesTitle} rows={foodCodes} />
			<CodeTable title={t.lookup.ingredientSourcesTitle} rows={ingredientCodes} />

			<p className="mt-8 text-xs text-muted">{t.common.footerNote}</p>
		</div>
	);
}
