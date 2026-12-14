import { cn } from "../lib/cn";

export function ProgressBar({
	value,
	max,
	label,
	valueLabel,
	className,
	tone = "ink",
}: {
	value: number;
	max: number;
	label: string;
	valueLabel?: string;
	className?: string;
	tone?: "ink" | "accent";
}) {
	const ratio = max > 0 ? Math.max(0, Math.min(value / max, 1)) : 0;
	const percent = Math.round(ratio * 100);
	return (
		<div className={cn("grid gap-1", className)}>
			<div className="flex items-baseline justify-between gap-2 text-xs">
				<span className="text-muted">{label}</span>
				<span className="tnum text-ink">{valueLabel ?? `${percent}%`}</span>
			</div>
			<div
				className="h-2 w-full bg-line"
				role="progressbar"
				aria-valuemin={0}
				aria-valuemax={max}
				aria-valuenow={Math.round(value)}
				aria-label={label}
			>
				<div
					className={cn("h-full", tone === "accent" ? "bg-accent" : "bg-ink")}
					style={{ width: `${percent}%` }}
				/>
			</div>
		</div>
	);
}
