import { cn } from "../lib/cn";

export interface NutritionRow {
	label: string;
	value: number;
	unit: string;
	emphasis?: boolean;
}

export function NutritionTable({
	rows,
	ariaLabel,
	className,
}: {
	rows: NutritionRow[];
	ariaLabel: string;
	className?: string;
}) {
	return (
		<table className={cn("w-full border-collapse text-sm", className)} aria-label={ariaLabel}>
			<tbody>
				{rows.map((row) => (
					<tr key={row.label} className="border-b border-line last:border-b-0">
						<th
							scope="row"
							className={cn(
								"py-1.5 pr-4 text-left font-normal",
								row.emphasis ? "font-semibold text-ink" : "text-muted",
							)}
						>
							{row.label}
						</th>
						<td
							className={cn(
								"tnum py-1.5 text-right",
								row.emphasis ? "font-semibold text-ink" : "text-ink",
							)}
						>
							{formatNumber(row.value)}
							<span className="ml-1 text-xs text-muted">{row.unit}</span>
						</td>
					</tr>
				))}
			</tbody>
		</table>
	);
}

export function formatNumber(value: number): string {
	if (!Number.isFinite(value)) {
		return "-";
	}
	const rounded = Math.round(value * 10) / 10;
	return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}
