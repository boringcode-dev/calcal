import { useLang } from "@calcal/i18n";
import { cn } from "@calcal/ui";

export type Step = 0 | 1 | 2 | 3;

export function StepIndicator({ step, onSelect }: { step: Step; onSelect: (step: Step) => void }) {
	const { t } = useLang();
	const labels = [t.calc.steps.body, t.calc.steps.goal, t.calc.steps.results, t.calc.steps.macro];
	return (
		<nav aria-label={t.calc.stepLabel}>
			<p className="label-caps m-0">
				{t.calc.stepLabel} {step + 1} / {labels.length}
			</p>
			<ol className="mt-2 flex flex-wrap gap-1 border-b border-line pb-3">
				{labels.map((label, index) => {
					const target = index as Step;
					const active = index === step;
					const done = index < step;
					return (
						<li key={label}>
							<button
								type="button"
								disabled={!done && !active}
								aria-current={active ? "step" : undefined}
								onClick={() => {
									if (done) {
										onSelect(target);
									}
								}}
								className={cn(
									"inline-flex h-9 items-center border px-3 text-sm font-medium sm:h-11",
									active
										? "border-ink bg-ink text-paper"
										: done
											? "border-line bg-surface text-ink hover:border-ink"
											: "border-line bg-surface text-muted opacity-60",
								)}
							>
								{index + 1}. {label}
							</button>
						</li>
					);
				})}
			</ol>
		</nav>
	);
}
