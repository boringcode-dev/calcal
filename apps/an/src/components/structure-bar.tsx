import type { Meta } from "@calcal/api";
import { useLang } from "@calcal/i18n";
import { Button } from "@calcal/ui";
import type { PlannerState } from "../lib/plan";

function Stepper({
	label,
	value,
	min,
	max,
	onChange,
}: {
	label: string;
	value: number;
	min: number;
	max: number;
	onChange: (value: number) => void;
}) {
	return (
		<div>
			<p className="label-caps m-0">{label}</p>
			<div className="mt-1 flex items-center gap-2">
				<Button
					type="button"
					size="icon"
					variant="secondary"
					disabled={value <= min}
					aria-label={`${label} −`}
					onClick={() => onChange(value - 1)}
				>
					−
				</Button>
				<span className="tnum w-6 text-center font-semibold">{value}</span>
				<Button
					type="button"
					size="icon"
					variant="secondary"
					disabled={value >= max}
					aria-label={`${label} +`}
					onClick={() => onChange(value + 1)}
				>
					+
				</Button>
			</div>
		</div>
	);
}

export function StructureBar({
	state,
	meta,
	total,
	ratioValid,
	onMainCountChange,
	onSnackCountChange,
	onRegenerate,
}: {
	state: PlannerState;
	meta: Meta;
	total: number;
	ratioValid: boolean;
	onMainCountChange: (value: number) => void;
	onSnackCountChange: (value: number) => void;
	onRegenerate: () => void;
}) {
	const { t } = useLang();
	return (
		<section className="mt-6 border-t border-line pt-4">
			<h2 className="text-xl">{t.planner.mealsTitle}</h2>
			<div className="mt-3 flex flex-wrap items-end gap-6">
				<Stepper
					label={t.planner.mains}
					value={state.mainCount}
					min={meta.mealPlan.minMeals}
					max={meta.mealPlan.maxMeals}
					onChange={onMainCountChange}
				/>
				<Stepper
					label={t.planner.snacks}
					value={state.snackCount}
					min={meta.mealPlan.minSnacks}
					max={meta.mealPlan.maxSnacks}
					onChange={onSnackCountChange}
				/>
				<div>
					<p className="label-caps m-0">{t.planner.ratioTotal}</p>
					<p
						className={`tnum m-0 mt-1 text-lg font-semibold ${
							ratioValid ? "text-ink" : "text-accent"
						}`}
					>
						{total}%
					</p>
				</div>
				<Button
					type="button"
					variant="secondary"
					size="sm"
					disabled={!ratioValid}
					onClick={onRegenerate}
				>
					{t.planner.regenerate}
				</Button>
			</div>
			<p className="mt-1 text-xs text-muted">{t.planner.ratioHint}</p>
			{!ratioValid ? (
				<p role="alert" className="mt-1 text-sm font-medium text-accent">
					{t.planner.ratioError}
				</p>
			) : null}
		</section>
	);
}
