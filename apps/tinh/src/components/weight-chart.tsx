import { useState } from "react";
import type { PointerEvent } from "react";
import type { CompositionPoint } from "@calcal/calc";
import { useLang } from "@calcal/i18n";
import { formatNumber } from "@calcal/ui";

function buildYScale(values: number[]): { min: number; max: number; ticks: number[] } {
	const minValue = Math.min(...values);
	const maxValue = Math.max(...values);
	const range = maxValue - minValue;
	const padding = range > 0 ? Math.max(range * 0.12, 0.5) : 2;
	const low = minValue - padding;
	const high = maxValue + padding;
	const rawStep = (high - low) / 4;
	const magnitude = 10 ** Math.floor(Math.log10(Math.max(rawStep, 1e-6)));
	const normalized = rawStep / magnitude;
	const step = (normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10) * magnitude;
	const min = Math.floor(low / step) * step;
	const max = Math.ceil(high / step) * step;
	const count = Math.max(1, Math.round((max - min) / step));
	const ticks = Array.from(
		{ length: count + 1 },
		(_, index) => Math.round((min + index * step) * 10) / 10,
	);
	return { min, max, ticks };
}

export function WeightChart({ points }: { points: CompositionPoint[] }) {
	const { t } = useLang();
	const [hoverIndex, setHoverIndex] = useState<number | null>(null);
	const first = points[0];
	const last = points[points.length - 1];
	if (!first || !last || points.length < 2) {
		return null;
	}

	const hasFat = points.every((point) => point.fatKg !== null);
	const fatValues = hasFat ? points.map((point) => point.fatKg ?? 0) : [];
	const values = [...points.map((point) => point.weightKg), ...fatValues];
	const width = 640;
	const height = 222;
	const pad = { left: 40, right: 16, top: 28, bottom: 38 };
	const plotWidth = width - pad.left - pad.right;
	const plotBottom = height - pad.bottom;
	const plotRight = width - pad.right;
	const yScale = buildYScale(values);
	const ySpan = yScale.max - yScale.min || 1;

	const xForWeek = (week: number) => pad.left + (week / last.week) * plotWidth;
	const xFor = (index: number) => xForWeek(points[index]?.week ?? index);
	const yFor = (kg: number) => pad.top + (1 - (kg - yScale.min) / ySpan) * (plotBottom - pad.top);
	const pathFor = (pointValues: number[]) =>
		pointValues
			.map(
				(kg, index) => `${index === 0 ? "M" : "L"}${xFor(index).toFixed(1)} ${yFor(kg).toFixed(1)}`,
			)
			.join(" ");
	const weightPath = pathFor(points.map((point) => point.weightKg));
	const fatPath = hasFat ? pathFor(fatValues) : null;
	const xTicks = Array.from(
		new Set([
			0,
			Math.round(last.week / 4),
			Math.round(last.week / 2),
			Math.round((last.week * 3) / 4),
			last.week,
		]),
	).sort((a, b) => a - b);
	const summary =
		hasFat && first.fatKg !== null && last.fatKg !== null
			? `${t.calc.chartWeight}: ${formatNumber(first.weightKg)} → ${formatNumber(last.weightKg)} kg; ${t.calc.chartFat}: ${formatNumber(first.fatKg)} → ${formatNumber(last.fatKg)} kg`
			: `${t.calc.chartWeight}: ${formatNumber(first.weightKg)} → ${formatNumber(last.weightKg)} kg`;

	const hoverPoint = hoverIndex === null ? null : (points[hoverIndex] ?? null);
	const hoverX = hoverIndex === null ? 0 : xFor(hoverIndex);
	const hoverPercent = (hoverX / width) * 100;
	const tooltipTransform =
		hoverPercent < 28
			? "translateX(0)"
			: hoverPercent > 72
				? "translateX(-100%)"
				: "translateX(-50%)";

	const handlePointerMove = (event: PointerEvent<SVGSVGElement>) => {
		const rect = event.currentTarget.getBoundingClientRect();
		if (rect.width === 0) {
			return;
		}
		const svgX = ((event.clientX - rect.left) / rect.width) * width;
		const fraction = Math.min(1, Math.max(0, (svgX - pad.left) / plotWidth));
		const targetWeek = fraction * last.week;
		let nearest = 0;
		for (let index = 1; index < points.length; index += 1) {
			if (
				Math.abs((points[index]?.week ?? index) - targetWeek) <
				Math.abs((points[nearest]?.week ?? nearest) - targetWeek)
			) {
				nearest = index;
			}
		}
		setHoverIndex(nearest);
	};

	return (
		<figure className="m-0">
			<div className="relative">
				<svg
					viewBox={`0 0 ${width} ${height}`}
					className="w-full touch-none"
					role="img"
					aria-label={`${t.calc.projected}: ${summary}`}
					onPointerMove={handlePointerMove}
					onPointerLeave={() => setHoverIndex(null)}
				>
					{yScale.ticks.map((tick) => (
						<g key={tick}>
							<line
								x1={pad.left}
								x2={plotRight}
								y1={yFor(tick)}
								y2={yFor(tick)}
								stroke="currentColor"
								strokeWidth="1"
								className="text-line"
							/>
							<text
								x={pad.left - 8}
								y={yFor(tick) + 3.5}
								textAnchor="end"
								fontSize={10}
								fill="currentColor"
								className="text-muted"
							>
								{formatNumber(tick)}
							</text>
						</g>
					))}
					<text
						x={pad.left - 8}
						y={pad.top - 14}
						textAnchor="end"
						fontSize={10}
						fill="currentColor"
						className="text-muted"
					>
						kg
					</text>
					<line
						x1={pad.left}
						x2={plotRight}
						y1={plotBottom}
						y2={plotBottom}
						stroke="currentColor"
						strokeWidth="1"
						className="text-muted"
					/>
					<line
						x1={pad.left}
						x2={pad.left}
						y1={pad.top}
						y2={plotBottom}
						stroke="currentColor"
						strokeWidth="1"
						className="text-muted"
					/>
					{xTicks.map((week) => (
						<g key={week}>
							<line
								x1={xForWeek(week)}
								x2={xForWeek(week)}
								y1={plotBottom}
								y2={plotBottom + 4}
								stroke="currentColor"
								strokeWidth="1"
								className="text-muted"
							/>
							<text
								x={xForWeek(week)}
								y={plotBottom + 16}
								textAnchor="middle"
								fontSize={10}
								fill="currentColor"
								className="text-muted"
							>
								{week}
							</text>
						</g>
					))}
					<text
						x={plotRight}
						y={height - 4}
						textAnchor="end"
						fontSize={10}
						fill="currentColor"
						className="text-muted"
					>
						{t.calc.weeks}
					</text>
					<path
						d={weightPath}
						fill="none"
						stroke="currentColor"
						strokeWidth="2"
						className="text-accent"
					/>
					{fatPath ? (
						<path
							d={fatPath}
							fill="none"
							stroke="currentColor"
							strokeWidth="2"
							strokeDasharray="5 4"
							className="text-ink"
						/>
					) : null}
					<circle cx={xFor(0)} cy={yFor(first.weightKg)} r="3.5" className="fill-ink" />
					<circle
						cx={xFor(points.length - 1)}
						cy={yFor(last.weightKg)}
						r="3.5"
						className="fill-accent"
					/>
					{hasFat && first.fatKg !== null && last.fatKg !== null ? (
						<>
							<circle cx={xFor(0)} cy={yFor(first.fatKg)} r="3" className="fill-ink" />
							<circle
								cx={xFor(points.length - 1)}
								cy={yFor(last.fatKg)}
								r="3"
								className="fill-ink"
							/>
						</>
					) : null}
					{hoverPoint ? (
						<g aria-hidden="true">
							<line
								x1={hoverX}
								x2={hoverX}
								y1={pad.top}
								y2={plotBottom}
								stroke="currentColor"
								strokeWidth="1"
								strokeDasharray="3 3"
								className="text-muted"
							/>
							<circle
								cx={hoverX}
								cy={yFor(hoverPoint.weightKg)}
								r="4.5"
								strokeWidth="1.5"
								className="fill-accent stroke-paper"
							/>
							{hoverPoint.fatKg !== null ? (
								<circle
									cx={hoverX}
									cy={yFor(hoverPoint.fatKg)}
									r="4"
									strokeWidth="1.5"
									className="fill-ink stroke-paper"
								/>
							) : null}
						</g>
					) : null}
				</svg>
				{hoverPoint ? (
					<div
						className="pointer-events-none absolute top-1 z-10 whitespace-nowrap border border-line bg-surface px-2 py-1.5 text-xs shadow-lg"
						style={{ left: `${hoverPercent}%`, transform: tooltipTransform }}
					>
						<p className="m-0 font-medium">
							{hoverPoint.week} {t.calc.weeks}
						</p>
						<p className="tnum m-0 mt-0.5">
							{t.calc.chartWeight}: {formatNumber(hoverPoint.weightKg)} kg
						</p>
						{hoverPoint.fatKg !== null ? (
							<p className="tnum m-0">
								{t.calc.chartFat}: {formatNumber(hoverPoint.fatKg)} kg
							</p>
						) : null}
						{hoverPoint.leanKg !== null ? (
							<p className="tnum m-0">
								{t.calc.leanMass}: {formatNumber(hoverPoint.leanKg)} kg
							</p>
						) : null}
					</div>
				) : null}
			</div>
			<div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
				<span className="inline-flex items-center gap-1.5">
					<span className="inline-block h-0.5 w-4 bg-accent" aria-hidden="true" />
					{t.calc.chartWeight}
				</span>
				{hasFat ? (
					<span className="inline-flex items-center gap-1.5">
						<span
							className="inline-block w-4 border-t-2 border-dashed border-ink"
							aria-hidden="true"
						/>
						{t.calc.chartFat}
					</span>
				) : null}
			</div>
			<figcaption className="mt-1 flex justify-between gap-3 text-sm text-muted">
				<span>
					{t.calc.startWeight}:{" "}
					<span className="tnum text-ink">{formatNumber(first.weightKg)} kg</span>
					{hasFat && first.fatKg !== null ? (
						<span className="block text-xs">
							{t.calc.chartFat}: <span className="tnum">{formatNumber(first.fatKg)} kg</span>
						</span>
					) : null}
				</span>
				<span className="text-right">
					{last.week} {t.calc.weeks}:{" "}
					<span className="tnum text-ink">{formatNumber(last.weightKg)} kg</span>
					{hasFat && last.fatKg !== null ? (
						<span className="block text-xs">
							{t.calc.chartFat}: <span className="tnum">{formatNumber(last.fatKg)} kg</span>
						</span>
					) : null}
				</span>
			</figcaption>
		</figure>
	);
}
