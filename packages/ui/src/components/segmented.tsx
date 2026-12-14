import { cn } from "../lib/cn";

export interface SegmentedOption<T extends string> {
	value: T;
	label: string;
}

export function Segmented<T extends string>({
	label,
	value,
	options,
	onChange,
	className,
}: {
	label: string;
	value: T;
	options: SegmentedOption<T>[];
	onChange: (value: T) => void;
	className?: string;
}) {
	return (
		<div role="group" aria-label={label} className={cn("flex flex-wrap gap-1", className)}>
			{options.map((option) => (
				<button
					key={option.value}
					type="button"
					aria-pressed={value === option.value}
					onClick={() => onChange(option.value)}
					className={cn(
						"inline-flex h-9 items-center border px-3 text-sm font-medium sm:h-11",
						value === option.value
							? "border-ink bg-ink text-paper"
							: "border-line bg-surface text-muted hover:border-ink hover:text-ink",
					)}
				>
					{option.label}
				</button>
			))}
		</div>
	);
}
