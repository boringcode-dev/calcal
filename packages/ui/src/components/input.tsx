import type { ComponentProps } from "react";
import { cn } from "../lib/cn";

export function Input({ className, ...props }: ComponentProps<"input">) {
	return (
		<input
			className={cn(
				"h-9 w-full border border-line bg-surface px-3 text-base text-ink placeholder:text-muted/70 aria-invalid:border-accent sm:h-11",
				className,
			)}
			{...props}
		/>
	);
}
