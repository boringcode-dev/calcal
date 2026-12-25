import type { FormEvent } from "react";
import { WEIGHT_GOALS } from "@calcal/calc";
import type { ActivityLevel } from "@calcal/calc";
import type { Meta } from "@calcal/api";
import { useLang } from "@calcal/i18n";
import { Button, EnergyRail, formatNumber, Stat } from "@calcal/ui";
import { References } from "../components/references";
import type { CalcResults } from "../lib/calc";

export function ResultsStep({
	results,
	activityLevel,
	meta,
	onBack,
	onContinue,
}: {
	results: CalcResults;
	activityLevel: ActivityLevel;
	meta: Meta;
	onBack: () => void;
	onContinue: () => void;
}) {
	const { t } = useLang();
	const primaryLabel =
		results.bmr.primaryMethod === "katch-mcardle" ? t.calc.katchMcArdle : t.calc.mifflin;

	const methods = [
		{
			key: "mifflin",
			label: t.calc.mifflin,
			value: results.bmr.mifflin,
			primary: results.bmr.primaryMethod === "mifflin",
		},
		{
			key: "harris",
			label: t.calc.harrisBenedict,
			value: results.bmr.harrisBenedict,
			primary: false,
		},
		...(results.bmr.katchMcArdle === null
			? []
			: [
					{
						key: "katch",
						label: t.calc.katchMcArdle,
						value: results.bmr.katchMcArdle,
						primary: results.bmr.primaryMethod === "katch-mcardle",
					},
				]),
	];

	const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		onContinue();
	};

	return (
		<form onSubmit={handleSubmit} className="mt-6">
			<div className="grid gap-6 sm:grid-cols-2">
				<Stat
					label={t.calc.bmr}
					value={formatNumber(results.bmr.primary)}
					unit={t.common.kcal}
					note={primaryLabel}
				/>
				<Stat
					label={t.calc.tdee}
					value={formatNumber(results.tdeeKcal)}
					unit={t.common.kcal}
					note={`× ${results.activityFactor} · +${formatNumber(Math.round(results.tdeeKcal - results.bmr.primary))} ${t.calc.burnPerDay}`}
				/>
			</div>
			<p className="mt-3 text-xs text-muted">
				{t.calc.activityLevels[activityLevel]}: {t.calc.activityExamples[activityLevel]}
			</p>

			<section className="mt-8" aria-labelledby="bmr-methods-heading">
				<h3 id="bmr-methods-heading" className="text-xl">
					{t.calc.bmrMethods}
				</h3>
				<table className="mt-2 w-full border-collapse text-sm">
					<tbody>
						{methods.map((method) => (
							<tr key={method.key} className="border-b border-line">
								<th scope="row" className="py-2 pr-3 text-left font-normal text-muted">
									{method.label}
									{method.primary ? (
										<span className="ml-2 text-xs font-semibold uppercase tracking-wide text-accent">
											{t.calc.primaryMethod}
										</span>
									) : null}
								</th>
								<td className="tnum py-2 text-right font-medium">
									{formatNumber(method.value)}{" "}
									<span className="text-xs text-muted">{t.common.kcal}</span>
								</td>
							</tr>
						))}
					</tbody>
				</table>
				<p className="mt-2 text-xs text-muted">{t.calc.bmrNote}</p>
			</section>

			<section className="mt-8" aria-labelledby="targets-heading">
				<h3 id="targets-heading" className="text-xl">
					{t.calc.targets}
				</h3>
				<EnergyRail
					tdee={results.tdeeKcal}
					targets={results.targets}
					labels={{
						lose: t.calc.weightLabels.lose,
						maintain: t.calc.weightLabels.maintain,
						gain: t.calc.weightLabels.gain,
						tdee: t.calc.tdee,
					}}
					unit={t.common.kcal}
					className="mt-4"
				/>
				<table className="mt-4 w-full border-collapse text-sm">
					<tbody>
						{WEIGHT_GOALS.map((goal) => (
							<tr key={goal} className="border-b border-line">
								<th scope="row" className="py-2 pr-3 text-left font-normal text-muted">
									{t.calc.weightLabels[goal]}
								</th>
								<td className="tnum py-2 text-right font-medium">
									{formatNumber(results.targets[goal])}{" "}
									<span className="text-xs text-muted">
										{t.common.kcal} {t.calc.perDay}
									</span>
								</td>
							</tr>
						))}
					</tbody>
				</table>
				{results.targetClamped ? (
					<p className="mt-3 border-l-2 border-accent pl-3 text-sm">{t.calc.floorApplied}</p>
				) : null}
				<p className="mt-2 text-xs text-muted">{t.calc.tdeeNote}</p>
			</section>

			<div className="mt-8 flex flex-wrap gap-2">
				<Button type="button" variant="secondary" onClick={onBack}>
					{t.common.back}
				</Button>
				<Button type="submit">{t.calc.continue}</Button>
			</div>

			<References meta={meta} bmr={results.bmr.primary} />
		</form>
	);
}
