import type { ReactNode } from "react";
import { cn } from "../lib/cn";

export function Stat({
	label,
	value,
	unit,
	note,
	className,
}: {
	label: string;
	value: ReactNode;
	unit?: string;
	note?: string;
	className?: string;
}) {
	return (
		<div className={cn("border-t-2 border-ink pt-2", className)}>
			<p className="label-caps m-0">{label}</p>
			<p className="tnum m-0 font-display text-4xl font-bold leading-none">
				{value}
				{unit ? <span className="ml-1 text-base font-semibold text-muted">{unit}</span> : null}
			</p>
			{note ? <p className="mt-1 text-xs text-muted">{note}</p> : null}
		</div>
	);
}
