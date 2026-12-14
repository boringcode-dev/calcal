import * as SliderPrimitive from "@radix-ui/react-slider";
import { cn } from "../lib/cn";

export interface SliderProps {
	value: number;
	onValueChange: (value: number) => void;
	min: number;
	max: number;
	step: number;
	ariaLabel: string;
	className?: string;
}

export function Slider({
	value,
	onValueChange,
	min,
	max,
	step,
	ariaLabel,
	className,
}: SliderProps) {
	return (
		<SliderPrimitive.Root
			value={[value]}
			onValueChange={(values) => {
				const next = values[0];
				if (next !== undefined) {
					onValueChange(next);
				}
			}}
			min={min}
			max={max}
			step={step}
			aria-label={ariaLabel}
			className={cn("relative flex h-6 w-full touch-none items-center", className)}
		>
			<SliderPrimitive.Track className="relative h-1.5 w-full grow bg-line">
				<SliderPrimitive.Range className="absolute h-full bg-accent" />
			</SliderPrimitive.Track>
			<SliderPrimitive.Thumb className="block h-5 w-5 border-2 border-ink bg-paper outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink" />
		</SliderPrimitive.Root>
	);
}
