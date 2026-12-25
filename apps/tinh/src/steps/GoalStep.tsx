import type { FormEvent } from "react";
import { goalDirection, projectComposition, WEIGHT_GOALS } from "@calcal/calc";
import type { WeightGoal } from "@calcal/calc";
import type { Meta } from "@calcal/api";
import { useLang } from "@calcal/i18n";
import { Button, FieldError, formatNumber, Input, Label, Segmented, Slider } from "@calcal/ui";
import { WeightChart } from "../components/weight-chart";

export interface GoalErrors {
	duration?: string;
	targetBodyFat?: string;
}

function parseNumber(value: string): number | null {
	const normalized = value.trim().replace(",", ".");
	if (normalized === "") {
		return null;
	}
	const parsed = Number(normalized);
	return Number.isFinite(parsed) ? parsed : null;
}

export function GoalStep({
	weightGoal,
	pace,
	duration,
	weightKg,
	bodyFatPct,
	targetBodyFat,
	errors,
	meta,
	onWeightGoalChange,
	onPaceChange,
	onDurationChange,
	onTargetBodyFatChange,
	onBack,
	onContinue,
}: {
	weightGoal: WeightGoal;
	pace: number;
	duration: string;
	weightKg: number;
	bodyFatPct: number | null;
	targetBodyFat: string;
	errors: GoalErrors;
	meta: Meta;
	onWeightGoalChange: (goal: WeightGoal) => void;
	onPaceChange: (pace: number) => void;
	onDurationChange: (duration: string) => void;
	onTargetBodyFatChange: (targetBodyFat: string) => void;
	onBack: () => void;
	onContinue: () => GoalErrors;
}) {
	const { t } = useLang();
	const limits = meta.limits;
	const weeks = Math.max(0, Math.min(Math.round(Number(duration) || 0), limits.durationMax));
	const usesPace = goalDirection(weightGoal) !== 0;
	const parsedTargetBodyFat = parseNumber(targetBodyFat);
	const validTargetBodyFat =
		parsedTargetBodyFat !== null &&
		parsedTargetBodyFat >= limits.bodyFatMin &&
		parsedTargetBodyFat <= limits.bodyFatMax
			? parsedTargetBodyFat
			: null;
	const composition = projectComposition({
		startWeightKg: weightKg,
		weightGoal,
		paceKgPerWeek: pace,
		weeks,
		bodyFatPct,
		targetBodyFatPct: validTargetBodyFat,
	});
	const compositionConflict =
		composition.fatDirection !== null &&
		((weightGoal === "lose" && composition.fatDirection !== "lose") ||
			(weightGoal === "maintain" && composition.fatDirection === "gain"));

	const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const result = onContinue();
		if (result.targetBodyFat) {
			document.getElementById("goal-target-body-fat")?.focus();
		} else if (result.duration) {
			document.getElementById("goal-duration")?.focus();
		}
	};

	return (
		<form onSubmit={handleSubmit} noValidate className="mt-6 max-w-xl">
			<fieldset className="m-0 border-0 p-0">
				<legend className="text-sm font-medium">{t.calc.weightGoalTitle}</legend>
				<Segmented
					label={t.calc.weightGoalTitle}
					value={weightGoal}
					options={WEIGHT_GOALS.map((value) => ({
						value,
						label: t.calc.weightLabels[value],
					}))}
					onChange={onWeightGoalChange}
					className="mt-2"
				/>
				<p className="mt-2 max-w-prose text-xs text-muted">{t.calc.weightHints[weightGoal]}</p>
			</fieldset>

			{usesPace ? (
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
			) : null}

			{bodyFatPct !== null ? (
				<div className="mt-6">
					<div className="max-w-[16rem]">
						<Label htmlFor="goal-target-body-fat">
							{t.calc.targetBodyFat}{" "}
							<span className="font-normal text-muted">({t.calc.bodyFatOptional})</span>
						</Label>
						<Input
							id="goal-target-body-fat"
							className="mt-1"
							type="number"
							inputMode="decimal"
							min={limits.bodyFatMin}
							max={limits.bodyFatMax}
							step="0.1"
							value={targetBodyFat}
							onChange={(event) => onTargetBodyFatChange(event.target.value)}
							aria-invalid={errors.targetBodyFat ? true : undefined}
							aria-describedby={
								errors.targetBodyFat ? "goal-target-body-fat-error" : "goal-target-body-fat-hint"
							}
						/>
						<FieldError id="goal-target-body-fat-error" message={errors.targetBodyFat} />
						<p id="goal-target-body-fat-hint" className="mt-1 text-xs text-muted">
							{t.calc.currentBodyFat}: {formatNumber(bodyFatPct)}% · {t.calc.targetBodyFatHint}
						</p>
					</div>
					{composition.startFatKg !== null &&
					composition.endFatKg !== null &&
					composition.startLeanKg !== null &&
					composition.endLeanKg !== null &&
					composition.fatChangeKg !== null ? (
						<div className="mt-4 max-w-xl border-l-2 border-line pl-3 text-sm">
							<p className="tnum m-0">
								{t.calc.targetWeight}: ≈ {formatNumber(composition.targetWeightKg)} kg
							</p>
							<p className="tnum m-0 mt-1">
								{t.calc.fatMass}: {formatNumber(composition.startFatKg)} kg →{" "}
								{formatNumber(composition.endFatKg)} kg
							</p>
							<p className="tnum m-0 mt-1">
								{t.calc.leanMass}: {formatNumber(composition.startLeanKg)} kg →{" "}
								{formatNumber(composition.endLeanKg)} kg
							</p>
							<p className="tnum m-0 mt-1">
								{composition.fatDirection === "lose"
									? `${t.calc.fatToLose}: ≈ ${formatNumber(Math.abs(composition.fatChangeKg))} kg`
									: composition.fatDirection === "gain"
										? `${t.calc.fatToGain}: ≈ ${formatNumber(composition.fatChangeKg)} kg`
										: t.calc.fatStable}
							</p>
							<p className="m-0 mt-1 text-xs text-muted">{t.calc.compositionEstimateNote}</p>
						</div>
					) : null}
					{compositionConflict ? (
						<p className="mt-3 max-w-xl border-l-2 border-accent pl-3 text-sm">
							{t.calc.compositionWarning}
						</p>
					) : null}
				</div>
			) : null}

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
				<WeightChart points={composition.points} />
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
