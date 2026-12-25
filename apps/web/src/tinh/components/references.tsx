import { tdee } from "@calcal/calc";
import type { Meta } from "@calcal/api";
import { useLang } from "@calcal/i18n";
import { formatNumber } from "@calcal/ui";

export function References({ meta, bmr }: { meta: Meta; bmr?: number }) {
	const { t } = useLang();
	return (
		<details className="mt-10 border-t border-line pt-4">
			<summary className="cursor-pointer font-display text-2xl font-semibold">
				{t.calc.references}
			</summary>
			<p className="mt-2 text-sm text-muted">{t.calc.referencesIntro}</p>
			<ul className="mt-3 grid gap-4">
				{meta.formulas.map((formula) => (
					<li key={formula.id}>
						<p className="m-0 font-medium">{formula.name}</p>
						<p className="m-0 text-sm text-muted">{formula.citation}</p>
						<a
							href={formula.url}
							target="_blank"
							rel="noreferrer"
							className="text-sm text-accent underline underline-offset-4"
						>
							{t.common.viewSource} ↗
						</a>
					</li>
				))}
			</ul>

			<h3 className="mt-6 text-xl">{t.calc.activityTable}</h3>
			<table className="w-full border-collapse text-sm">
				<thead>
					<tr className="border-b-2 border-ink text-left">
						<th scope="col" className="py-2 pr-3 font-semibold">
							{t.calc.activity}
						</th>
						<th scope="col" className="py-2 text-right font-semibold">
							{t.calc.factor}
						</th>
						{bmr !== undefined ? (
							<th scope="col" className="py-2 pl-4 text-right font-semibold">
								{t.calc.burnPerDay}
							</th>
						) : null}
					</tr>
				</thead>
				<tbody>
					{meta.activityFactors.map((entry) => (
						<tr key={entry.id} className="border-b border-line">
							<td className="py-2 pr-3">
								{t.calc.activityLevels[entry.id]}
								<span className="block text-xs text-muted">{t.calc.activityHints[entry.id]}</span>
								<span className="block text-xs text-muted">
									{t.calc.examples}: {t.calc.activityExamples[entry.id]}
								</span>
							</td>
							<td className="tnum py-2 text-right">{entry.factor}</td>
							{bmr !== undefined ? (
								<td className="tnum py-2 pl-4 text-right">
									≈ {formatNumber(Math.round(tdee(bmr, entry.factor)))}
								</td>
							) : null}
						</tr>
					))}
				</tbody>
			</table>
			{bmr !== undefined ? (
				<p className="mt-2 text-xs text-muted">{t.calc.burnEstimateNote}</p>
			) : null}

			<h3 className="mt-6 text-xl">{t.calc.energyBalance}</h3>
			<p className="m-0 text-sm text-muted">{t.calc.energyBalanceCaveat}</p>
			<p className="mt-4 text-sm">{t.common.disclaimer}</p>
		</details>
	);
}
