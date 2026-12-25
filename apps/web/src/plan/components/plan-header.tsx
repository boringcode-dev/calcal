import type { Meta } from "@calcal/api";
import type { Nutrition } from "@calcal/calc";
import { goalDirection } from "@calcal/calc";
import { useLang } from "@calcal/i18n";
import { Button, cn, formatNumber, MacroBar, ProgressBar } from "@calcal/ui";
import { GOAL_LABEL_KEYS } from "../lib/plan";
import type { PlannerTargets } from "../lib/plan";

export function PlanHeader({
	targets,
	actual,
	meta,
	ratioValid,
	onEditTargets,
	onOpenStructure,
	onOpenRebuild,
}: {
	targets: PlannerTargets;
	actual: Nutrition;
	meta: Meta;
	ratioValid: boolean;
	onEditTargets: () => void;
	onOpenStructure: () => void;
	onOpenRebuild: () => void;
}) {
	const { t } = useLang();
	const goalLabel = t.planner[GOAL_LABEL_KEYS[targets.goal]];
	const diff = actual.kcal - targets.kcal;
	const tolerance = Math.max(targets.kcal * 0.05, 1);
	const status =
		Math.abs(diff) <= tolerance ? "ok" : diff < 0 ? ("under" as const) : ("over" as const);
	const statusText =
		status === "ok"
			? t.planner.statusOnTrack
			: `${status === "under" ? t.planner.statusUnder : t.planner.statusOver} ${formatNumber(Math.abs(diff))} ${t.common.kcal}`;

	return (
		<section className="mt-6 border border-line bg-surface p-4">
			<div className="flex flex-wrap items-start justify-between gap-4">
				<div className="min-w-0">
					<div className="flex flex-wrap items-center gap-x-3 gap-y-1">
						<p className="label-caps m-0">{t.planner.targetsTitle}</p>
						<span className={cn("text-xs font-medium", status === "ok" ? "text-ok" : "text-muted")}>
							{statusText}
						</span>
					</div>
					<p className="tnum m-0 mt-1 font-display text-3xl font-bold">
						{formatNumber(actual.kcal)}{" "}
						<span className="text-base font-medium text-muted">
							/ {formatNumber(targets.kcal)} {t.common.kcal} {t.calc.perDay}
						</span>
					</p>
					<p className="tnum m-0 mt-1 text-sm text-muted">
						{t.common.protein} {formatNumber(actual.protein)}/{formatNumber(targets.protein)} g
						{" · "}
						{t.common.carbs} {formatNumber(actual.carbs)}/{formatNumber(targets.carbs)} g{" · "}
						{t.common.fat} {formatNumber(actual.fat)}/{formatNumber(targets.fat)} g
					</p>
					<p className="m-0 mt-1 text-xs text-muted">
						{goalLabel}
						{goalDirection(targets.goal) !== 0
							? ` · ${targets.pace.toFixed(2)} kg ${t.calc.perWeek}`
							: null}
					</p>
				</div>
				<div className="flex flex-wrap gap-2">
					<Button type="button" variant="secondary" size="sm" onClick={onEditTargets}>
						{t.planner.editTargets}
					</Button>
					<Button type="button" variant="secondary" size="sm" onClick={onOpenStructure}>
						{t.planner.structure}
					</Button>
					<Button
						type="button"
						variant="secondary"
						size="sm"
						disabled={!ratioValid}
						onClick={onOpenRebuild}
					>
						{t.planner.regenerate}
					</Button>
				</div>
			</div>
			<ProgressBar
				value={actual.kcal}
				max={targets.kcal}
				label={t.planner.dayTotal}
				className="mt-3"
				tone="accent"
			/>
			<MacroBar
				proteinKcal={actual.protein * meta.energy.proteinKcalPerG}
				carbsKcal={actual.carbs * meta.energy.carbsKcalPerG}
				fatKcal={actual.fat * meta.energy.fatKcalPerG}
				labels={{
					protein: t.common.protein,
					carbs: t.common.carbs,
					fat: t.common.fat,
				}}
				className="mt-3"
			/>
			{!ratioValid ? (
				<p role="alert" className="mt-2 text-sm font-medium text-accent">
					{t.planner.ratioError}
				</p>
			) : null}
		</section>
	);
}
