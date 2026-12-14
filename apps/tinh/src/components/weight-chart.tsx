import { useLang } from "@calcal/i18n";
import type { WeightPoint } from "@calcal/calc";
import { formatNumber } from "@calcal/ui";

export function WeightChart({ points }: { points: WeightPoint[] }) {
	const { t } = useLang();
	const first = points[0];
	const last = points[points.length - 1];
	if (!first || !last || points.length < 2) {
		return null;
	}

	const width = 640;
	const height = 180;
	const pad = { left: 16, right: 16, top: 16, bottom: 24 };
	const values = points.map((point) => point.kg);
	const min = Math.min(...values);
	const max = Math.max(...values);
	const span = max - min || 1;

	const xFor = (index: number) =>
		pad.left + (index / (points.length - 1)) * (width - pad.left - pad.right);
	const yFor = (kg: number) => pad.top + (1 - (kg - min) / span) * (height - pad.top - pad.bottom);

	const path = points
		.map(
			(point, index) =>
				`${index === 0 ? "M" : "L"}${xFor(index).toFixed(1)} ${yFor(point.kg).toFixed(1)}`,
		)
		.join(" ");

	return (
		<figure className="m-0">
			<svg
				viewBox={`0 0 ${width} ${height}`}
				className="w-full"
				role="img"
				aria-label={`${t.calc.projected}: ${formatNumber(first.kg)} kg → ${formatNumber(
					last.kg,
				)} kg`}
			>
				{[0, 0.5, 1].map((fraction) => (
					<line
						key={fraction}
						x1={pad.left}
						x2={width - pad.right}
						y1={pad.top + fraction * (height - pad.top - pad.bottom)}
						y2={pad.top + fraction * (height - pad.top - pad.bottom)}
						stroke="currentColor"
						strokeWidth="1"
						className="text-line"
					/>
				))}
				<path d={path} fill="none" stroke="currentColor" strokeWidth="2" className="text-accent" />
				<circle cx={xFor(0)} cy={yFor(first.kg)} r="3.5" className="fill-ink" />
				<circle cx={xFor(points.length - 1)} cy={yFor(last.kg)} r="3.5" className="fill-accent" />
			</svg>
			<figcaption className="mt-2 flex justify-between gap-3 text-sm text-muted">
				<span>
					{t.calc.startWeight}: <span className="tnum text-ink">{formatNumber(first.kg)} kg</span>
				</span>
				<span className="text-right">
					{last.week} {t.calc.weeks}:{" "}
					<span className="tnum text-ink">{formatNumber(last.kg)} kg</span>
				</span>
			</figcaption>
		</figure>
	);
}
