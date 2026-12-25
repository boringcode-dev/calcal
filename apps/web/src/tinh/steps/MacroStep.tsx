import type { Meta } from "@calcal/api";
import { useLang } from "@calcal/i18n";
import { Button, buttonVariants, formatNumber, MacroBar, planHandoffUrl } from "@calcal/ui";
import { References } from "../components/references";
import type { CalcResults } from "../lib/calc";
import type { CalculatorState } from "../lib/profile";

export function MacroStep({
	state,
	results,
	meta,
	onBack,
	onEditTargets,
}: {
	state: CalculatorState;
	results: CalcResults;
	meta: Meta;
	onBack: () => void;
	onEditTargets: () => void;
}) {
	const { t } = useLang();
	const { macros } = results;
	const macroProfile = results.macroProfile;
	const proteinKcal = macros.protein * meta.energy.proteinKcalPerG;
	const carbsKcal = macros.carbs * meta.energy.carbsKcalPerG;
	const fatKcal = macros.fat * meta.energy.fatKcalPerG;
	const proteinPerKg = macros.protein / state.profile.weightKg;
	const fatShare = macros.kcal > 0 ? (fatKcal / macros.kcal) * 100 : 0;
	const carbsShare = macros.kcal > 0 ? (carbsKcal / macros.kcal) * 100 : 0;
	const fatTargetG =
		(macros.kcal * meta.macroRanges.fatEnergyPct[macroProfile]) / 100 / meta.energy.fatKcalPerG;
	const fatFloorApplied = macros.fat > fatTargetG + 1e-6;
	const proteinTargetGPerKg = meta.macroRanges.proteinGPerKg[macroProfile];
	const fatTargetPct = meta.macroRanges.fatEnergyPct[macroProfile];

	const handoff = planHandoffUrl({
		kcal: macros.kcal,
		protein: macros.protein,
		carbs: macros.carbs,
		fat: macros.fat,
		goal: state.weightGoal,
		pace: state.paceKgPerWeek,
	});

	return (
		<div className="mt-6">
			<h3 className="text-3xl">
				{formatNumber(macros.kcal)}{" "}
				<span className="text-lg font-medium text-muted">
					{t.common.kcal} {t.calc.perDay}
				</span>
			</h3>
			<p className="max-w-prose text-sm text-muted">{t.calc.macrosHint}</p>
			<p className="mt-2 max-w-xl text-sm">
				<span className="font-medium">{t.calc.goalLabels[macroProfile]}:</span>{" "}
				{t.calc.goalHints[macroProfile]}{" "}
				<span className="tnum text-muted">
					({formatNumber(proteinTargetGPerKg)} {t.calc.gramsPerKg} {t.common.protein} ·{" "}
					{formatNumber(fatTargetPct)}% {t.common.fat} · {t.calc.carbsRemainder})
				</span>
			</p>

			<MacroBar
				proteinKcal={proteinKcal}
				carbsKcal={carbsKcal}
				fatKcal={fatKcal}
				labels={{
					protein: t.common.protein,
					carbs: t.common.carbs,
					fat: t.common.fat,
				}}
				className="mt-4 max-w-xl"
			/>

			<table className="mt-6 w-full max-w-xl border-collapse text-sm">
				<tbody>
					<tr className="border-b border-line">
						<th scope="row" className="py-2 pr-3 text-left font-normal text-muted">
							{t.common.protein}
						</th>
						<td className="tnum py-2 text-right font-medium">{formatNumber(macros.protein)} g</td>
						<td className="tnum py-2 pl-4 text-right text-muted">
							{formatNumber(proteinPerKg)} {t.calc.gramsPerKg}
						</td>
					</tr>
					<tr className="border-b border-line">
						<th scope="row" className="py-2 pr-3 text-left font-normal text-muted">
							{t.common.fat}
						</th>
						<td className="tnum py-2 text-right font-medium">{formatNumber(macros.fat)} g</td>
						<td className="tnum py-2 pl-4 text-right text-muted">
							{formatNumber(fatShare)}% {t.calc.energyShare}
						</td>
					</tr>
					<tr className="border-b border-line">
						<th scope="row" className="py-2 pr-3 text-left font-normal text-muted">
							{t.common.carbs}
						</th>
						<td className="tnum py-2 text-right font-medium">{formatNumber(macros.carbs)} g</td>
						<td className="tnum py-2 pl-4 text-right text-muted">
							{formatNumber(carbsShare)}% {t.calc.energyShare}
						</td>
					</tr>
				</tbody>
			</table>

			{results.targetClamped ? (
				<p className="mt-4 max-w-xl border-l-2 border-accent pl-3 text-sm">{t.calc.floorApplied}</p>
			) : null}
			{fatFloorApplied ? (
				<p className="mt-2 max-w-xl text-xs text-muted">{t.calc.fatFloorApplied}</p>
			) : null}

			<div className="mt-8 flex flex-wrap items-center gap-3">
				<a href={handoff} className={buttonVariants({ variant: "primary" })}>
					{t.calc.planCta}
				</a>
				<Button type="button" variant="secondary" onClick={onEditTargets}>
					{t.calc.editTargets}
				</Button>
				<Button type="button" variant="ghost" onClick={onBack}>
					{t.common.back}
				</Button>
			</div>
			<p className="mt-3 text-xs text-muted">{t.common.estimate}</p>

			<References meta={meta} bmr={results.bmr.primary} />
		</div>
	);
}
