import { useEffect, useMemo, useRef, useState } from "react";
import type { Meta } from "@calcal/api";
import type { Profile } from "@calcal/calc";
import type { Dict } from "@calcal/i18n";
import { useLang } from "@calcal/i18n";
import { StepIndicator } from "./components/step-indicator";
import type { Step } from "./components/step-indicator";
import { computeAll } from "./lib/calc";
import { loadState, saveState } from "./lib/profile";
import type { CalculatorState } from "./lib/profile";
import { BodyStep } from "./steps/BodyStep";
import type { BodyErrors, BodyForm } from "./steps/BodyStep";
import { GoalStep } from "./steps/GoalStep";
import type { GoalErrors } from "./steps/GoalStep";
import { MacroStep } from "./steps/MacroStep";
import { ResultsStep } from "./steps/ResultsStep";

function parseNumber(value: string): number | null {
	const normalized = value.trim().replace(",", ".");
	if (normalized === "") {
		return null;
	}
	const parsed = Number(normalized);
	return Number.isFinite(parsed) ? parsed : null;
}

function rangeMessage(t: Dict, min: number, max: number): string {
	return `${t.common.outOfRange} (${min}-${max})`;
}

function toBodyForm(state: CalculatorState): BodyForm {
	return {
		sex: state.profile.sex,
		age: String(state.profile.age),
		weightKg: String(state.profile.weightKg),
		heightCm: String(state.profile.heightCm),
		bodyFatPct: state.profile.bodyFatPct === null ? "" : String(state.profile.bodyFatPct),
		activity: state.profile.activity,
	};
}

function validateBody(
	form: BodyForm,
	meta: Meta,
	t: Dict,
): { errors: BodyErrors; profile?: Profile } {
	const limits = meta.limits;
	const errors: BodyErrors = {};

	const age = parseNumber(form.age);
	if (age === null) {
		errors.age = t.common.invalidNumber;
	} else if (!Number.isInteger(age) || age < limits.ageMin || age > limits.ageMax) {
		errors.age = rangeMessage(t, limits.ageMin, limits.ageMax);
	}

	const weight = parseNumber(form.weightKg);
	if (weight === null) {
		errors.weightKg = t.common.invalidNumber;
	} else if (weight < limits.weightMin || weight > limits.weightMax) {
		errors.weightKg = rangeMessage(t, limits.weightMin, limits.weightMax);
	}

	const height = parseNumber(form.heightCm);
	if (height === null) {
		errors.heightCm = t.common.invalidNumber;
	} else if (height < limits.heightMin || height > limits.heightMax) {
		errors.heightCm = rangeMessage(t, limits.heightMin, limits.heightMax);
	}

	const bodyFatRaw = form.bodyFatPct.trim();
	let bodyFatPct: number | null = null;
	if (bodyFatRaw !== "") {
		const bodyFat = parseNumber(bodyFatRaw);
		if (bodyFat === null) {
			errors.bodyFatPct = t.common.invalidNumber;
		} else if (bodyFat < limits.bodyFatMin || bodyFat > limits.bodyFatMax) {
			errors.bodyFatPct = rangeMessage(t, limits.bodyFatMin, limits.bodyFatMax);
		} else {
			bodyFatPct = bodyFat;
		}
	}

	if (Object.keys(errors).length > 0 || age === null || weight === null || height === null) {
		return { errors };
	}

	return {
		errors,
		profile: {
			sex: form.sex,
			age,
			weightKg: weight,
			heightCm: height,
			activity: form.activity,
			bodyFatPct,
		},
	};
}

function validateDuration(value: string, meta: Meta, t: Dict): { error?: string; weeks?: number } {
	const parsed = parseNumber(value);
	if (parsed === null) {
		return { error: t.common.invalidNumber };
	}
	if (
		!Number.isInteger(parsed) ||
		parsed < meta.limits.durationMin ||
		parsed > meta.limits.durationMax
	) {
		return { error: rangeMessage(t, meta.limits.durationMin, meta.limits.durationMax) };
	}
	return { weeks: parsed };
}

export function Calculator({ meta }: { meta: Meta }) {
	const { t } = useLang();
	const [state, setState] = useState<CalculatorState>(() => loadState(meta));
	const [step, setStep] = useState<Step>(0);
	const [bodyForm, setBodyForm] = useState<BodyForm>(() => toBodyForm(state));
	const [bodyErrors, setBodyErrors] = useState<BodyErrors>({});
	const [durationInput, setDurationInput] = useState(String(state.durationWeeks));
	const [targetBodyFatInput, setTargetBodyFatInput] = useState(
		state.targetBodyFatPct === null ? "" : String(state.targetBodyFatPct),
	);
	const [goalErrors, setGoalErrors] = useState<GoalErrors>({});
	const headingRef = useRef<HTMLHeadingElement>(null);

	const results = useMemo(() => computeAll(state, meta), [state, meta]);

	useEffect(() => {
		saveState(state);
	}, [state]);

	useEffect(() => {
		window.scrollTo({ top: 0 });
		headingRef.current?.focus();
	}, [step]);

	const submitBody = (): BodyErrors => {
		const result = validateBody(bodyForm, meta, t);
		setBodyErrors(result.errors);
		if (result.profile) {
			const profile = result.profile;
			setState((previous) => ({ ...previous, profile }));
			setStep(1);
		}
		return result.errors;
	};

	const submitGoal = (): GoalErrors => {
		const result = validateDuration(durationInput, meta, t);
		const errors: GoalErrors = result.error ? { duration: result.error } : {};
		let targetBodyFatPct: number | null = null;
		if (state.profile.bodyFatPct !== null) {
			const raw = targetBodyFatInput.trim();
			if (raw !== "") {
				const parsed = parseNumber(raw);
				if (parsed === null) {
					errors.targetBodyFat = t.common.invalidNumber;
				} else if (parsed < meta.limits.bodyFatMin || parsed > meta.limits.bodyFatMax) {
					errors.targetBodyFat = rangeMessage(t, meta.limits.bodyFatMin, meta.limits.bodyFatMax);
				} else {
					targetBodyFatPct = parsed;
				}
			}
		}
		setGoalErrors(errors);
		if (typeof result.weeks === "number" && Object.keys(errors).length === 0) {
			const weeks = result.weeks;
			setState((previous) => ({ ...previous, durationWeeks: weeks, targetBodyFatPct }));
			setStep(2);
		}
		return errors;
	};

	const titles = [t.calc.steps.body, t.calc.steps.goal, t.calc.resultsTitle, t.calc.macrosTitle];

	return (
		<div>
			<StepIndicator
				step={step}
				onSelect={(next) => {
					if (next < step) {
						setStep(next);
					}
				}}
			/>
			<h2 ref={headingRef} tabIndex={-1} className="mt-5 text-3xl outline-none">
				{titles[step]}
			</h2>

			{step === 0 ? (
				<BodyStep
					form={bodyForm}
					setForm={setBodyForm}
					errors={bodyErrors}
					meta={meta}
					onContinue={submitBody}
				/>
			) : null}

			{step === 1 ? (
				<GoalStep
					weightGoal={state.weightGoal}
					pace={state.paceKgPerWeek}
					duration={durationInput}
					weightKg={state.profile.weightKg}
					bodyFatPct={state.profile.bodyFatPct}
					targetBodyFat={targetBodyFatInput}
					errors={goalErrors}
					meta={meta}
					onWeightGoalChange={(weightGoal) => {
						setState((previous) => ({ ...previous, weightGoal }));
						setGoalErrors((previous) =>
							previous.targetBodyFat ? { ...previous, targetBodyFat: undefined } : previous,
						);
					}}
					onPaceChange={(pace) => setState((previous) => ({ ...previous, paceKgPerWeek: pace }))}
					onDurationChange={setDurationInput}
					onTargetBodyFatChange={(value) => {
						setTargetBodyFatInput(value);
						setGoalErrors((previous) =>
							previous.targetBodyFat ? { ...previous, targetBodyFat: undefined } : previous,
						);
					}}
					onBack={() => setStep(0)}
					onContinue={submitGoal}
				/>
			) : null}

			{step === 2 ? (
				<ResultsStep
					results={results}
					activityLevel={state.profile.activity}
					meta={meta}
					onBack={() => setStep(1)}
					onContinue={() => setStep(3)}
				/>
			) : null}

			{step === 3 ? (
				<MacroStep
					state={state}
					results={results}
					meta={meta}
					onBack={() => setStep(2)}
					onEditTargets={() => setStep(1)}
				/>
			) : null}
		</div>
	);
}
