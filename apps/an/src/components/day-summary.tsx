import type { Food, Nutrition } from "@calcal/calc";
import type { Meta } from "@calcal/api";
import { useLang } from "@calcal/i18n";
import { formatNumber, MacroBar, ProgressBar } from "@calcal/ui";
import { ALL_GROUPS, mealCoversGroup } from "../lib/plan";
import type { MealState, PlannerTargets } from "../lib/plan";

export function DaySummary({
	targets,
	actual,
	meals,
	foods,
	meta,
}: {
	targets: PlannerTargets;
	actual: Nutrition;
	meals: MealState[];
	foods: Food[];
	meta: Meta;
}) {
	const { t } = useLang();
	const foodsBySlug = new Map(foods.map((food) => [food.slug, food]));
	const groupLabels = {
		protein: t.planner.groupProtein,
		carb: t.planner.groupCarb,
		fat: t.planner.groupFat,
		vegetable: t.planner.groupVegetable,
	} as const;

	return (
		<section className="mt-6 border border-line bg-surface p-4">
			<div className="flex flex-wrap items-baseline justify-between gap-2">
				<h2 className="m-0 text-xl">{t.planner.dayTotal}</h2>
				<p className="tnum m-0 text-sm text-muted">
					{formatNumber(actual.kcal)} / {formatNumber(targets.kcal)} {t.common.kcal}
				</p>
			</div>
			<ProgressBar
				value={actual.kcal}
				max={targets.kcal}
				label={`${t.planner.dayTotal} — ${t.common.kcal}`}
				className="mt-3"
				tone="accent"
			/>
			<MacroBar
				proteinKcal={actual.protein * meta.energy.proteinKcalPerG}
				carbsKcal={actual.carbs * meta.energy.carbsKcalPerG}
				fatKcal={actual.fat * meta.energy.fatKcalPerG}
				labels={{ protein: t.common.protein, carbs: t.common.carbs, fat: t.common.fat }}
				className="mt-4"
			/>
			<p className="tnum mt-2 text-sm text-muted">
				{t.common.protein} {formatNumber(actual.protein)} / {formatNumber(targets.protein)} g ·{" "}
				{t.common.carbs} {formatNumber(actual.carbs)} / {formatNumber(targets.carbs)} g ·{" "}
				{t.common.fat} {formatNumber(actual.fat)} / {formatNumber(targets.fat)} g
			</p>

			<h3 className="mt-5 text-lg">{t.planner.groupsSummary}</h3>
			<div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
				{ALL_GROUPS.map((group) => {
					const covered = meals.filter((meal) => mealCoversGroup(meal, group, foodsBySlug)).length;
					const complete = covered === meals.length;
					return (
						<div key={group} className="border-t border-line pt-1">
							<p className="m-0 text-xs text-muted">{groupLabels[group]}</p>
							<p
								className={`tnum m-0 text-sm font-semibold ${complete ? "text-ok" : "text-accent"}`}
							>
								{covered}/{meals.length}{" "}
								<span className="text-xs font-normal">
									{complete ? t.planner.covered : t.planner.missing}
								</span>
							</p>
						</div>
					);
				})}
			</div>
		</section>
	);
}
