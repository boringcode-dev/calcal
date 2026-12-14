import { cn } from "../lib/cn";

export interface MacroBarProps {
	proteinKcal: number;
	carbsKcal: number;
	fatKcal: number;
	labels: { protein: string; carbs: string; fat: string };
	className?: string;
}

export function MacroBar({ proteinKcal, carbsKcal, fatKcal, labels, className }: MacroBarProps) {
	const total = proteinKcal + carbsKcal + fatKcal;
	const shares =
		total > 0
			? {
					protein: (proteinKcal / total) * 100,
					carbs: (carbsKcal / total) * 100,
					fat: (fatKcal / total) * 100,
				}
			: { protein: 0, carbs: 0, fat: 0 };

	return (
		<figure className={cn("m-0", className)}>
			<div
				className="flex h-3 w-full overflow-hidden bg-line"
				role="img"
				aria-label={`${labels.protein} ${Math.round(shares.protein)}%, ${labels.carbs} ${Math.round(shares.carbs)}%, ${labels.fat} ${Math.round(shares.fat)}%`}
			>
				<div className="bg-ink" style={{ width: `${shares.protein}%` }} />
				<div className="bg-accent" style={{ width: `${shares.carbs}%` }} />
				<div className="bg-muted" style={{ width: `${shares.fat}%` }} />
			</div>
			<figcaption className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
				<span className="flex items-center gap-1.5">
					<span className="inline-block h-2 w-2 bg-ink" aria-hidden="true" />
					{labels.protein} <span className="tnum text-ink">{Math.round(shares.protein)}%</span>
				</span>
				<span className="flex items-center gap-1.5">
					<span className="inline-block h-2 w-2 bg-accent" aria-hidden="true" />
					{labels.carbs} <span className="tnum text-ink">{Math.round(shares.carbs)}%</span>
				</span>
				<span className="flex items-center gap-1.5">
					<span className="inline-block h-2 w-2 bg-muted" aria-hidden="true" />
					{labels.fat} <span className="tnum text-ink">{Math.round(shares.fat)}%</span>
				</span>
			</figcaption>
		</figure>
	);
}
