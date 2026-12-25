import { useLang } from "@calcal/i18n";
import type { Food, FoodGroup, PlanRow } from "@calcal/calc";
import { servingStepForGroup } from "@calcal/calc";
import { Button, formatNumber, lookupFoodUrl } from "@calcal/ui";
import { clampServings } from "../lib/plan";

const GROUP_ORDER: FoodGroup[] = ["protein", "carb", "fat", "vegetable"];

export function FoodRow({
	row,
	rowIndex,
	mealId,
	foods,
	foodsBySlug,
	similar,
	onFoodChange,
	onServingsChange,
	onRemove,
}: {
	row: PlanRow;
	rowIndex: number;
	mealId: string;
	foods: Food[];
	foodsBySlug: Map<string, Food>;
	similar: Food[];
	onFoodChange: (slug: string) => void;
	onServingsChange: (servings: number) => void;
	onRemove: () => void;
}) {
	const { t, lang } = useLang();
	const food = foodsBySlug.get(row.foodSlug);
	const servingStep = food ? servingStepForGroup(food.group) : 0.5;
	const selectId = `row-${mealId}-${rowIndex}`;
	const groupLabels: Record<FoodGroup, string> = {
		protein: t.planner.groupProtein,
		carb: t.planner.groupCarb,
		fat: t.planner.groupFat,
		vegetable: t.planner.groupVegetable,
	};

	const nameFor = (item: Food) => (lang === "vi" ? item.nameVi : (item.nameEn ?? item.nameVi));

	return (
		<li className="border-b border-line py-3 last:border-b-0">
			<div className="grid grid-cols-[1fr_auto] gap-2 sm:grid-cols-[1fr_auto_auto] sm:items-start">
				<div className="col-span-2 sm:col-span-1">
					<label htmlFor={selectId} className="sr-only">
						{t.planner.food}
					</label>
					<div className="relative">
						<select
							id={selectId}
							value={row.foodSlug}
							onChange={(event) => onFoodChange(event.target.value)}
							className="h-9 w-full appearance-none border border-line bg-surface pl-3 pr-10 text-base text-ink sm:h-11"
						>
							<option value="">{t.planner.chooseFood}</option>
							{GROUP_ORDER.map((group) => (
								<optgroup key={group} label={groupLabels[group]}>
									{foods
										.filter((item) => item.group === group)
										.map((item) => (
											<option key={item.slug} value={item.slug}>
												{nameFor(item)}
											</option>
										))}
								</optgroup>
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
					{food ? (
						<p className="mt-1 text-xs text-muted">
							{formatNumber(food.kcal)} {t.common.kcal} {t.common.per100g} ·{" "}
							<a
								href={lookupFoodUrl(food.slug)}
								className="text-accent underline underline-offset-2"
							>
								{t.nav.traCuu} ↗
							</a>
						</p>
					) : null}
				</div>
				<div className="flex items-center gap-1">
					<Button
						type="button"
						size="icon"
						variant="secondary"
						aria-label={`${t.planner.servings} −`}
						onClick={() => onServingsChange(clampServings(row.servings - servingStep, food?.group))}
					>
						−
					</Button>
					<span className="tnum w-10 text-center">{row.servings}</span>
					<Button
						type="button"
						size="icon"
						variant="secondary"
						aria-label={`${t.planner.servings} +`}
						onClick={() => onServingsChange(clampServings(row.servings + servingStep, food?.group))}
					>
						+
					</Button>
					<span className="text-xs text-muted">{t.planner.servings}</span>
				</div>
				<Button
					type="button"
					size="icon"
					variant="ghost"
					aria-label={t.planner.removeRow}
					onClick={onRemove}
				>
					×
				</Button>
			</div>

			{food && similar.length > 0 ? (
				<div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs">
					<span className="text-muted" title={t.planner.similarHint}>
						{t.planner.similar}:
					</span>
					{similar.map((item) => (
						<button
							key={item.slug}
							type="button"
							onClick={() => onFoodChange(item.slug)}
							className="inline-flex min-h-6 items-center px-1 text-accent underline underline-offset-2 hover:text-accent-strong"
						>
							{nameFor(item)}
						</button>
					))}
				</div>
			) : null}
		</li>
	);
}
