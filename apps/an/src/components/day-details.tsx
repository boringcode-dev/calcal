import type { Food } from "@calcal/calc";
import { useLang } from "@calcal/i18n";
import { ALL_GROUPS, mealCoversGroup } from "../lib/plan";
import type { MealState } from "../lib/plan";

export function DayDetails({ meals, foods }: { meals: MealState[]; foods: Food[] }) {
	const { t } = useLang();
	const foodsBySlug = new Map(foods.map((food) => [food.slug, food]));
	const groupLabels = {
		protein: t.planner.groupProtein,
		carb: t.planner.groupCarb,
		fat: t.planner.groupFat,
		vegetable: t.planner.groupVegetable,
	} as const;
	const coverage = ALL_GROUPS.map((group) => {
		const covered = meals.filter((meal) => mealCoversGroup(meal, group, foodsBySlug)).length;
		return { group, covered, complete: covered === meals.length };
	});
	const completeCount = coverage.filter((entry) => entry.complete).length;

	return (
		<details className="mt-4 border-t border-line pt-3 text-sm">
			<summary className="cursor-pointer text-muted">
				{t.planner.dayDetails} · {completeCount}/{ALL_GROUPS.length} {t.planner.groupsCovered}
			</summary>
			<div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
				{coverage.map(({ group, covered, complete }) => (
					<div key={group} className="border-t border-line pt-1">
						<p className="m-0 text-xs text-muted">{groupLabels[group]}</p>
						<p className={`tnum m-0 text-sm font-semibold ${complete ? "text-ok" : "text-accent"}`}>
							{covered}/{meals.length}{" "}
							<span className="text-xs font-normal">
								{complete ? t.planner.covered : t.planner.missing}
							</span>
						</p>
					</div>
				))}
			</div>
		</details>
	);
}
