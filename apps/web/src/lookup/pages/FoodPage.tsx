import { useEffect } from "react";
import { ApiError } from "@calcal/api";
import { perServingNutrition } from "@calcal/calc";
import { useLang } from "@calcal/i18n";
import {
	buttonVariants,
	ErrorState,
	foodHandoffUrl,
	formatNumber,
	Link,
	LoadingState,
	NutritionTable,
	setPageMeta,
	SourceLink,
	Stat,
} from "@calcal/ui";
import { useFood } from "../lib/hooks";

export function FoodPage({ slug }: { slug: string }) {
	const { t, lang } = useLang();
	const state = useFood(slug);

	useEffect(() => {
		if (state.status !== "ready") {
			return;
		}
		const food = state.data;
		const name = lang === "vi" ? food.nameVi : (food.nameEn ?? food.nameVi);
		setPageMeta(
			`${name} — ${formatNumber(food.kcal)} ${t.common.kcal} ${t.common.per100g} | CalCal`,
			`${name}: ${formatNumber(food.protein)} g ${t.common.protein}, ${formatNumber(
				food.carbs,
			)} g ${t.common.carbs}, ${formatNumber(food.fat)} g ${t.common.fat} ${t.common.per100g}. ${t.common.footerNote}`,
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

	const food = state.data;
	const name = lang === "vi" ? food.nameVi : (food.nameEn ?? food.nameVi);
	const altName = lang === "vi" ? food.nameEn : food.nameVi;
	const serving = perServingNutrition(food);
	const servingLabel =
		(lang === "vi" ? food.servingLabelVi : food.servingLabelEn) ??
		`${formatNumber(food.servingG ?? 100)} g`;

	const per100Rows = [
		{ label: t.common.kcal, value: food.kcal, unit: t.common.kcal, emphasis: true },
		{ label: t.common.protein, value: food.protein, unit: "g" },
		{ label: t.common.carbs, value: food.carbs, unit: "g" },
		{ label: t.common.fat, value: food.fat, unit: "g" },
	];

	const perServingRows = [
		{ label: t.common.kcal, value: serving.kcal, unit: t.common.kcal, emphasis: true },
		{ label: t.common.protein, value: serving.protein, unit: "g" },
		{ label: t.common.carbs, value: serving.carbs, unit: "g" },
		{ label: t.common.fat, value: serving.fat, unit: "g" },
	];

	return (
		<article>
			<Link to="/lookup/" className="text-sm text-muted underline underline-offset-4">
				← {t.lookup.backToFoods}
			</Link>
			<header className="mt-3 border-b-2 border-ink pb-4">
				<p className="label-caps m-0">{t.lookup.categories[food.category]}</p>
				<h1 className="mt-1 text-4xl">{name}</h1>
				{altName && altName !== name ? <p className="mt-1 text-muted">{altName}</p> : null}
			</header>

			<div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
				<Stat
					label={t.common.kcal}
					value={formatNumber(food.kcal)}
					unit={t.common.kcal}
					note={t.common.per100g}
				/>
				<Stat label={t.common.protein} value={formatNumber(food.protein)} unit="g" />
				<Stat label={t.common.carbs} value={formatNumber(food.carbs)} unit="g" />
				<Stat label={t.common.fat} value={formatNumber(food.fat)} unit="g" />
			</div>

			<div className="mt-8 grid gap-8 sm:grid-cols-2">
				<section aria-labelledby="per100-heading">
					<h2 id="per100-heading" className="text-xl">
						{t.lookup.nutrition} — {t.common.per100g}
					</h2>
					<NutritionTable rows={per100Rows} ariaLabel={`${name} ${t.common.per100g}`} />
				</section>
				<section aria-labelledby="serving-heading">
					<h2 id="serving-heading" className="text-xl">
						{t.lookup.nutrition} — {servingLabel}
					</h2>
					<NutritionTable rows={perServingRows} ariaLabel={`${name} ${servingLabel}`} />
					<p className="mt-2 text-xs text-muted">
						{formatNumber(food.servingG ?? 100)} g {t.common.perServing}
					</p>
				</section>
			</div>

			<section className="mt-8 border-t border-line pt-4">
				<p className="m-0 text-sm text-muted">{t.common.source}</p>
				<SourceLink code={food.sourceCode} url={food.sourceUrl} />
			</section>

			<div className="mt-8 flex flex-wrap items-center gap-3">
				<a href={foodHandoffUrl(food.slug)} className={buttonVariants({ variant: "primary" })}>
					{t.lookup.addToPlan}
				</a>
				<Link to="/lookup/sources" className="text-sm text-accent underline underline-offset-4">
					{t.lookup.sourcesTitle}
				</Link>
			</div>

			<p className="mt-6 text-xs text-muted">{t.common.estimate}</p>
		</article>
	);
}
