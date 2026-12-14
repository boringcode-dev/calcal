import { useLang } from "@calcal/i18n";
import { APP_URLS, Button, formatNumber, withLang } from "@calcal/ui";
import type { PlannerTargets } from "../lib/plan";

export function TargetBar({ targets, onEdit }: { targets: PlannerTargets; onEdit: () => void }) {
	const { t, lang } = useLang();
	const goalLabel =
		targets.goal === "lose"
			? t.planner.goalLose
			: targets.goal === "gain"
				? t.planner.goalGain
				: t.planner.goalMaintain;

	return (
		<section className="mt-6 border border-line bg-surface p-4">
			<div className="flex flex-wrap items-start justify-between gap-3">
				<div>
					<p className="label-caps m-0">{t.planner.targetsTitle}</p>
					<p className="tnum m-0 font-display text-3xl font-bold">
						{formatNumber(targets.kcal)}{" "}
						<span className="text-base font-medium text-muted">
							{t.common.kcal} {t.calc.perDay}
						</span>
					</p>
					<p className="tnum m-0 mt-1 text-sm text-muted">
						{t.common.protein} {formatNumber(targets.protein)} g · {t.common.carbs}{" "}
						{formatNumber(targets.carbs)} g · {t.common.fat} {formatNumber(targets.fat)} g
					</p>
					<p className="m-0 mt-1 text-xs text-muted">
						{goalLabel} · {targets.pace.toFixed(2)} kg {t.calc.perWeek}
					</p>
				</div>
				<div className="flex flex-wrap gap-2">
					<Button type="button" variant="secondary" size="sm" onClick={onEdit}>
						{t.planner.editTargets}
					</Button>
					<a
						href={withLang(APP_URLS.tinh, lang)}
						className="inline-flex h-9 items-center border border-line bg-surface px-3 text-sm font-medium text-ink hover:border-ink sm:h-11"
					>
						{t.planner.useCalculator}
					</a>
				</div>
			</div>
		</section>
	);
}
