import type { FormEvent } from "react";
import { projectWeight } from "@calcal/calc";
import type { Goal } from "@calcal/calc";
import type { Meta } from "@calcal/api";
import { useLang } from "@calcal/i18n";
import { Button, FieldError, Input, Label, Segmented, Slider } from "@calcal/ui";
import { WeightChart } from "../components/weight-chart";

export interface GoalErrors {
	duration?: string;
}

export function GoalStep({
	goal,
	pace,
	duration,
	weightKg,
	errors,
	meta,
	onGoalChange,
	onPaceChange,
	onDurationChange,
	onBack,
	onContinue,
}: {
	goal: Goal;
	pace: number;
	duration: string;
	weightKg: number;
	errors: GoalErrors;
	meta: Meta;
	onGoalChange: (goal: Goal) => void;
	onPaceChange: (pace: number) => void;
	onDurationChange: (duration: string) => void;
	onBack: () => void;
	onContinue: () => GoalErrors;
}) {
	const { t } = useLang();
	const limits = meta.limits;
	const weeks = Math.max(0, Math.min(Math.round(Number(duration) || 0), limits.durationMax));
	const points = projectWeight({
		startKg: weightKg,
		paceKgPerWeek: pace,
		weeks,
		goal,
	});

	const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const result = onContinue();
		if (result.duration) {
			document.getElementById("goal-duration")?.focus();
		}
	};

	return (
		<form onSubmit={handleSubmit} noValidate className="mt-6 max-w-xl">
			<fieldset className="m-0 border-0 p-0">
				<legend className="text-sm font-medium">{t.calc.goalTitle}</legend>
				<Segmented
					label={t.calc.goalTitle}
					value={goal}
					options={[
						{ value: "lose", label: t.calc.goalLose },
						{ value: "maintain", label: t.calc.goalMaintain },
						{ value: "gain", label: t.calc.goalGain },
					]}
					onChange={onGoalChange}
					className="mt-2"
				/>
			</fieldset>

			<div className="mt-6">
				<Label>{t.calc.pace}</Label>
				<div className="mt-2 flex items-center gap-4">
					<Slider
						value={pace}
						onValueChange={onPaceChange}
						min={limits.paceMin}
						max={limits.paceMax}
						step={0.25}
						ariaLabel={t.calc.pace}
					/>
					<span className="tnum shrink-0 text-sm">
						{pace.toFixed(2)} kg {t.calc.perWeek}
					</span>
				</div>
				<p className="mt-1 text-xs text-muted">{t.calc.paceHint}</p>
			</div>

			<div className="mt-5 max-w-[14rem]">
				<Label htmlFor="goal-duration">{t.calc.duration}</Label>
				<Input
					id="goal-duration"
					className="mt-1"
					type="number"
					inputMode="numeric"
					min={limits.durationMin}
					max={limits.durationMax}
					step="1"
					value={duration}
					onChange={(event) => onDurationChange(event.target.value)}
					aria-invalid={errors.duration ? true : undefined}
					aria-describedby={errors.duration ? "goal-duration-error" : undefined}
				/>
				<FieldError id="goal-duration-error" message={errors.duration} />
			</div>

			<div className="mt-8">
				<h3 className="text-xl">{t.calc.projected}</h3>
				<WeightChart points={points} />
				<p className="mt-2 text-xs text-muted">{t.calc.projectedHint}</p>
			</div>

			<div className="mt-8 flex flex-wrap gap-2">
				<Button type="button" variant="secondary" onClick={onBack}>
					{t.common.back}
				</Button>
				<Button type="submit">{t.calc.continue}</Button>
			</div>
		</form>
	);
}
