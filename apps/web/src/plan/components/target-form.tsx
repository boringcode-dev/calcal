import { useState } from "react";
import type { FormEvent } from "react";
import { goalDirection, WEIGHT_GOALS } from "@calcal/calc";
import type { Meta } from "@calcal/api";
import { useLang } from "@calcal/i18n";
import {
	APP_URLS,
	Button,
	Dialog,
	FieldError,
	Input,
	Label,
	Segmented,
	Slider,
	withLang,
} from "@calcal/ui";
import { GOAL_LABEL_KEYS, parseTargetsForm, targetsToForm } from "../lib/plan";
import type { PlannerTargets, TargetsFormErrors, TargetsFormState } from "../lib/plan";

export function TargetForm({
	initial,
	meta,
	submitLabel,
	showCancel,
	embedded = false,
	onSubmit,
	onCancel,
}: {
	initial: PlannerTargets;
	meta: Meta;
	submitLabel: string;
	showCancel: boolean;
	embedded?: boolean;
	onSubmit: (targets: PlannerTargets) => void;
	onCancel: () => void;
}) {
	const { t, lang } = useLang();
	const [form, setForm] = useState<TargetsFormState>(() => targetsToForm(initial));
	const [errors, setErrors] = useState<TargetsFormErrors>({});

	const update = <K extends keyof TargetsFormState>(key: K, value: TargetsFormState[K]) => {
		setForm((previous) => ({ ...previous, [key]: value }));
	};

	const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const result = parseTargetsForm(form, meta, t);
		setErrors(result.errors);
		if (result.targets) {
			onSubmit(result.targets);
			return;
		}
		const order = ["kcal", "protein", "carbs", "fat"] as const;
		const firstInvalid = order.find((key) => result.errors[key]);
		if (firstInvalid) {
			document.getElementById(`target-${firstInvalid}`)?.focus();
		}
	};

	const fields = [
		{ key: "kcal", label: `${t.planner.targetKcal} (${t.common.kcal})`, step: "1" },
		{ key: "protein", label: `${t.common.protein} (g)`, step: "0.1" },
		{ key: "carbs", label: `${t.common.carbs} (g)`, step: "0.1" },
		{ key: "fat", label: `${t.common.fat} (g)`, step: "0.1" },
	] as const;

	return (
		<form onSubmit={handleSubmit} noValidate className={embedded ? "" : "mt-6 max-w-xl"}>
			{embedded ? null : <h2 className="m-0 text-2xl">{t.planner.formTitle}</h2>}
			<p className={embedded ? "m-0 text-sm text-muted" : "mt-1 text-sm text-muted"}>
				{t.planner.formHint}
			</p>
			<p className="mt-1 text-sm">
				<a
					href={withLang(APP_URLS.tinh, lang)}
					className="text-accent underline underline-offset-4 hover:text-accent-strong"
				>
					{t.planner.useCalculator} ↗
				</a>
			</p>

			<div className="mt-5 grid gap-5 sm:grid-cols-2">
				{fields.map((field) => (
					<div key={field.key}>
						<Label htmlFor={`target-${field.key}`}>{field.label}</Label>
						<Input
							id={`target-${field.key}`}
							className="mt-1"
							type="number"
							inputMode="decimal"
							step={field.step}
							value={form[field.key]}
							onChange={(event) => update(field.key, event.target.value)}
							aria-invalid={errors[field.key] ? true : undefined}
							aria-describedby={errors[field.key] ? `target-${field.key}-error` : undefined}
						/>
						<FieldError id={`target-${field.key}-error`} message={errors[field.key]} />
					</div>
				))}
			</div>

			<div className="mt-5">
				<Label>{t.planner.goalLabel}</Label>
				<Segmented
					label={t.planner.goalLabel}
					value={form.goal}
					options={WEIGHT_GOALS.map((value) => ({
						value,
						label: t.planner[GOAL_LABEL_KEYS[value]],
					}))}
					onChange={(value) => update("goal", value)}
					className="mt-2"
				/>
				<p className="mt-2 max-w-prose text-xs text-muted">{t.calc.weightHints[form.goal]}</p>
			</div>

			{goalDirection(form.goal) !== 0 ? (
				<div className="mt-5">
					<Label>{t.planner.pace}</Label>
					<div className="mt-2 flex items-center gap-4">
						<Slider
							value={form.pace}
							onValueChange={(value) => update("pace", value)}
							min={meta.limits.paceMin}
							max={meta.limits.paceMax}
							step={0.25}
							ariaLabel={t.planner.pace}
						/>
						<span className="tnum shrink-0 text-sm">{form.pace.toFixed(2)} kg</span>
					</div>
				</div>
			) : null}

			<div className="mt-7 flex flex-wrap gap-2">
				<Button type="submit">{submitLabel}</Button>
				{showCancel ? (
					<Button type="button" variant="secondary" onClick={onCancel}>
						{t.common.cancel}
					</Button>
				) : null}
			</div>
		</form>
	);
}

export function TargetDialog({
	open,
	initial,
	meta,
	onSubmit,
	onClose,
}: {
	open: boolean;
	initial: PlannerTargets;
	meta: Meta;
	onSubmit: (targets: PlannerTargets) => void;
	onClose: () => void;
}) {
	const { t } = useLang();
	return (
		<Dialog open={open} title={t.planner.editTargets} closeLabel={t.common.close} onClose={onClose}>
			{open ? (
				<TargetForm
					embedded
					initial={initial}
					meta={meta}
					submitLabel={t.planner.saveTargets}
					showCancel
					onSubmit={onSubmit}
					onCancel={onClose}
				/>
			) : null}
		</Dialog>
	);
}
