import type { Meta } from "@calcal/api";
import { useLang } from "@calcal/i18n";
import { Button, Dialog, Input } from "@calcal/ui";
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

export function StructureDialog({
	open,
	state,
	meta,
	mealNames,
	total,
	ratioValid,
	onMainCountChange,
	onSnackCountChange,
	onRatioChange,
	onEvenRatios,
	onClose,
}: {
	open: boolean;
	state: PlannerState;
	meta: Meta;
	mealNames: string[];
	total: number;
	ratioValid: boolean;
	onMainCountChange: (value: number) => void;
	onSnackCountChange: (value: number) => void;
	onRatioChange: (index: number, value: number) => void;
	onEvenRatios: () => void;
	onClose: () => void;
}) {
	const { t } = useLang();
	return (
		<Dialog open={open} title={t.planner.mealsTitle} closeLabel={t.common.close} onClose={onClose}>
			<div className="flex flex-wrap items-start gap-6">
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
			</div>
			<p className="mt-2 text-xs text-muted">{t.planner.ratioHint}</p>
			{!ratioValid ? (
				<p role="alert" className="mt-1 text-sm font-medium text-accent">
					{t.planner.ratioError}
				</p>
			) : null}

			<div className="mt-5">
				<div className="flex items-center justify-between gap-2">
					<p className="label-caps m-0">{t.planner.ratio}</p>
					<button
						type="button"
						onClick={onEvenRatios}
						className="text-xs text-accent underline underline-offset-2 hover:text-accent-strong"
					>
						{t.planner.evenShares}
					</button>
				</div>
				<ul className="mt-2 grid gap-2">
					{state.meals.map((meal, index) => {
						const inputId = `structure-ratio-${meal.id}`;
						return (
							<li key={meal.id} className="flex items-center justify-between gap-3">
								<label htmlFor={inputId} className="text-sm">
									{mealNames[index] ?? ""}
								</label>
								<div className="flex items-center gap-1">
									<Input
										id={inputId}
										type="number"
										inputMode="decimal"
										min={0}
										max={100}
										step="0.01"
										value={state.ratios[index] ?? 0}
										onChange={(event) => onRatioChange(index, Number(event.target.value))}
										className="w-24"
									/>
									<span className="text-sm">%</span>
								</div>
							</li>
						);
					})}
				</ul>
			</div>

			<div className="mt-6 flex justify-end">
				<Button type="button" onClick={onClose}>
					{t.planner.done}
				</Button>
			</div>
		</Dialog>
	);
}
