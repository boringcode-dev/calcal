import type { Dispatch, FormEvent, SetStateAction } from "react";
import { useMemo } from "react";
import { computeBmr, tdee } from "@calcal/calc";
import type { ActivityLevel, Sex } from "@calcal/calc";
import type { Meta } from "@calcal/api";
import { useLang } from "@calcal/i18n";
import {
	Button,
	FieldError,
	formatNumber,
	Input,
	Label,
	Segmented,
	Select,
	SelectItem,
} from "@calcal/ui";

export interface BodyForm {
	sex: Sex;
	age: string;
	weightKg: string;
	heightCm: string;
	bodyFatPct: string;
	activity: ActivityLevel;
}

export type BodyErrors = Partial<Record<"age" | "weightKg" | "heightCm" | "bodyFatPct", string>>;

function parseNumber(value: string): number | null {
	const normalized = value.trim().replace(",", ".");
	if (normalized === "") {
		return null;
	}
	const parsed = Number(normalized);
	return Number.isFinite(parsed) ? parsed : null;
}

export function BodyStep({
	form,
	setForm,
	errors,
	meta,
	onContinue,
}: {
	form: BodyForm;
	setForm: Dispatch<SetStateAction<BodyForm>>;
	errors: BodyErrors;
	meta: Meta;
	onContinue: () => BodyErrors;
}) {
	const { t } = useLang();
	const limits = meta.limits;

	const bmrEstimate = useMemo(() => {
		const age = parseNumber(form.age);
		const weightKg = parseNumber(form.weightKg);
		const heightCm = parseNumber(form.heightCm);
		if (
			age === null ||
			!Number.isInteger(age) ||
			age < limits.ageMin ||
			age > limits.ageMax ||
			weightKg === null ||
			weightKg < limits.weightMin ||
			weightKg > limits.weightMax ||
			heightCm === null ||
			heightCm < limits.heightMin ||
			heightCm > limits.heightMax
		) {
			return null;
		}
		const bodyFatRaw = form.bodyFatPct.trim();
		let bodyFatPct: number | null = null;
		if (bodyFatRaw !== "") {
			const parsed = parseNumber(bodyFatRaw);
			if (parsed === null || parsed < limits.bodyFatMin || parsed > limits.bodyFatMax) {
				return null;
			}
			bodyFatPct = parsed;
		}
		return computeBmr({
			sex: form.sex,
			age,
			weightKg,
			heightCm,
			activity: form.activity,
			bodyFatPct,
		}).primary;
	}, [form, limits]);

	const selectedFactor =
		meta.activityFactors.find((entry) => entry.id === form.activity)?.factor ?? 1.2;
	const activityTotal = bmrEstimate === null ? null : tdee(bmrEstimate, selectedFactor);
	const activityExtra =
		activityTotal === null || bmrEstimate === null ? null : activityTotal - bmrEstimate;

	const update = <K extends keyof BodyForm>(key: K, value: BodyForm[K]) => {
		setForm((previous) => ({ ...previous, [key]: value }));
	};

	const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const result = onContinue();
		const order = ["age", "weightKg", "heightCm", "bodyFatPct"] as const;
		const firstInvalid = order.find((key) => result[key]);
		if (firstInvalid) {
			document.getElementById(`body-${firstInvalid}`)?.focus();
		}
	};

	return (
		<form onSubmit={handleSubmit} noValidate className="mt-6 max-w-xl">
			<fieldset className="m-0 border-0 p-0">
				<legend className="text-sm font-medium">{t.calc.sex}</legend>
				<Segmented
					label={t.calc.sex}
					value={form.sex}
					options={[
						{ value: "male", label: t.calc.male },
						{ value: "female", label: t.calc.female },
					]}
					onChange={(value) => update("sex", value)}
					className="mt-2"
				/>
			</fieldset>

			<div className="mt-5 grid gap-5 sm:grid-cols-2">
				<div>
					<Label htmlFor="body-age">{t.calc.age}</Label>
					<Input
						id="body-age"
						className="mt-1"
						type="number"
						inputMode="numeric"
						min={limits.ageMin}
						max={limits.ageMax}
						step="1"
						value={form.age}
						onChange={(event) => update("age", event.target.value)}
						aria-invalid={errors.age ? true : undefined}
						aria-describedby={errors.age ? "body-age-error" : undefined}
					/>
					<FieldError id="body-age-error" message={errors.age} />
				</div>
				<div>
					<Label htmlFor="body-weightKg">{t.calc.weight}</Label>
					<Input
						id="body-weightKg"
						className="mt-1"
						type="number"
						inputMode="decimal"
						min={limits.weightMin}
						max={limits.weightMax}
						step="0.1"
						value={form.weightKg}
						onChange={(event) => update("weightKg", event.target.value)}
						aria-invalid={errors.weightKg ? true : undefined}
						aria-describedby={errors.weightKg ? "body-weightKg-error" : undefined}
					/>
					<FieldError id="body-weightKg-error" message={errors.weightKg} />
				</div>
				<div>
					<Label htmlFor="body-heightCm">{t.calc.height}</Label>
					<Input
						id="body-heightCm"
						className="mt-1"
						type="number"
						inputMode="decimal"
						min={limits.heightMin}
						max={limits.heightMax}
						step="0.1"
						value={form.heightCm}
						onChange={(event) => update("heightCm", event.target.value)}
						aria-invalid={errors.heightCm ? true : undefined}
						aria-describedby={errors.heightCm ? "body-heightCm-error" : undefined}
					/>
					<FieldError id="body-heightCm-error" message={errors.heightCm} />
				</div>
				<div>
					<Label htmlFor="body-bodyFatPct">
						{t.calc.bodyFat}{" "}
						<span className="font-normal text-muted">({t.calc.bodyFatOptional})</span>
					</Label>
					<Input
						id="body-bodyFatPct"
						className="mt-1"
						type="number"
						inputMode="decimal"
						min={limits.bodyFatMin}
						max={limits.bodyFatMax}
						step="0.1"
						value={form.bodyFatPct}
						onChange={(event) => update("bodyFatPct", event.target.value)}
						aria-invalid={errors.bodyFatPct ? true : undefined}
						aria-describedby={errors.bodyFatPct ? "body-bodyFatPct-error" : "body-bodyFatPct-hint"}
					/>
					<FieldError id="body-bodyFatPct-error" message={errors.bodyFatPct} />
					<p id="body-bodyFatPct-hint" className="mt-1 text-xs text-muted">
						{t.calc.bodyFatHint}
					</p>
				</div>
			</div>

			<div className="mt-5">
				<Label htmlFor="body-activity">{t.calc.activity}</Label>
				<Select
					id="body-activity"
					ariaLabel={t.calc.activity}
					value={form.activity}
					onValueChange={(value) => update("activity", value as ActivityLevel)}
					className="mt-1"
				>
					{meta.activityFactors.map((entry) => (
						<SelectItem
							key={entry.id}
							value={entry.id}
							aside={
								bmrEstimate === null
									? undefined
									: `≈ ${formatNumber(Math.round(tdee(bmrEstimate, entry.factor)))} ${t.calc.burnPerDay}`
							}
						>
							{t.calc.activityLevels[entry.id]}
						</SelectItem>
					))}
				</Select>
				<div className="mt-2 border-l-2 border-line pl-3">
					<p className="m-0 text-xs text-muted">{t.calc.activityHints[form.activity]}</p>
					<p className="m-0 mt-1 text-xs text-muted">
						<span className="font-medium text-ink">{t.calc.examples}:</span>{" "}
						{t.calc.activityExamples[form.activity]}
					</p>
					{activityTotal !== null && activityExtra !== null ? (
						<>
							<p className="tnum m-0 mt-2 text-sm">
								{t.calc.burned}: ≈ {formatNumber(Math.round(activityTotal))} {t.calc.burnPerDay}
								<span className="text-muted">
									{" "}
									· {t.calc.activityBurn}: +{formatNumber(Math.round(activityExtra))}{" "}
									{t.calc.burnPerDay}
								</span>
							</p>
							<p className="m-0 mt-1 text-xs text-muted">{t.calc.burnEstimateNote}</p>
						</>
					) : null}
				</div>
			</div>

			<div className="mt-8 flex flex-wrap items-center gap-4">
				<Button type="submit">{t.calc.continue}</Button>
				<p className="m-0 text-xs text-muted">{t.calc.savedProfile}</p>
			</div>
		</form>
	);
}
