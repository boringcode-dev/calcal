import { cn } from "../lib/cn";

export interface EnergyRailProps {
	tdee: number;
	targets: { lose: number; maintain: number; gain: number };
	labels: { lose: string; maintain: string; gain: string; tdee: string };
	unit: string;
	className?: string;
}

interface Marker {
	id: keyof EnergyRailProps["targets"];
	label: string;
	value: number;
	tone: string;
}

export function EnergyRail({ tdee, targets, labels, unit, className }: EnergyRailProps) {
	const values = [tdee, targets.lose, targets.maintain, targets.gain];
	const min = Math.min(...values);
	const max = Math.max(...values);
	const pad = Math.max((max - min) * 0.12, 100);
	const lo = min - pad;
	const hi = max + pad;
	const position = (value: number) => ((value - lo) / (hi - lo)) * 100;

	const markers: Marker[] = [
		{ id: "lose", label: labels.lose, value: targets.lose, tone: "bg-accent" },
		{ id: "maintain", label: labels.maintain, value: targets.maintain, tone: "bg-ink" },
		{ id: "gain", label: labels.gain, value: targets.gain, tone: "bg-muted" },
	];

	return (
		<figure className={cn("m-0", className)}>
			<div className="relative h-16" aria-hidden="true">
				<div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-line" />
				<div className="absolute inset-x-0 top-1/2 flex -translate-y-1/2 justify-between">
					{[0, 1, 2, 3, 4, 5, 6, 7, 8].map((tick) => (
						<span key={tick} className="h-2 w-px bg-line" />
					))}
				</div>
				<div
					className="absolute top-1/2 h-1 -translate-y-1/2 bg-accent/25"
					style={{
						left: `${position(Math.min(targets.lose, tdee))}%`,
						width: `${Math.abs(position(targets.gain) - position(targets.lose))}%`,
					}}
				/>
				<div
					className="absolute top-0 flex -translate-x-1/2 flex-col items-center"
					style={{ left: `${position(tdee)}%` }}
				>
					<span className="label-caps whitespace-nowrap">{labels.tdee}</span>
					<span className="h-3 w-px bg-ink" />
				</div>
				<span
					className="absolute top-1/2 h-3 w-px -translate-x-1/2 -translate-y-1/2 bg-ink"
					style={{ left: `${position(tdee)}%` }}
				/>
				{markers.map((marker) => (
					<span
						key={marker.id}
						className={cn(
							"absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-paper",
							marker.tone,
						)}
						style={{ left: `${position(marker.value)}%` }}
					/>
				))}
			</div>
			<figcaption className="mt-1 grid grid-cols-3 gap-2 text-xs">
				{markers.map((marker) => (
					<div key={marker.id} className="border-t border-line pt-1">
						<p className="m-0 text-muted">{marker.label}</p>
						<p className="tnum m-0 font-display text-xl font-bold text-ink">
							{Math.round(marker.value)}
							<span className="ml-1 text-xs font-medium text-muted">{unit}</span>
						</p>
					</div>
				))}
			</figcaption>
		</figure>
	);
}
