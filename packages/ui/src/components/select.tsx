import * as SelectPrimitive from "@radix-ui/react-select";
import type { ReactNode } from "react";
import { cn } from "../lib/cn";

export interface SelectProps {
	value: string;
	onValueChange: (value: string) => void;
	children: ReactNode;
	id?: string;
	ariaLabel?: string;
	className?: string;
}

export function Select({ value, onValueChange, children, id, ariaLabel, className }: SelectProps) {
	return (
		<SelectPrimitive.Root value={value} onValueChange={onValueChange}>
			<SelectPrimitive.Trigger
				id={id}
				aria-label={ariaLabel}
				className={cn(
					"flex h-9 w-full items-center justify-between border border-line bg-surface px-3 text-left text-base text-ink data-[placeholder]:text-muted/70 sm:h-11",
					className,
				)}
			>
				<SelectPrimitive.Value />
				<SelectPrimitive.Icon className="text-muted" aria-hidden="true">
					<svg width="12" height="8" viewBox="0 0 12 8" fill="none">
						<path d="M1 1.5 6 6.5l5-5" stroke="currentColor" strokeWidth="1.5" />
					</svg>
				</SelectPrimitive.Icon>
			</SelectPrimitive.Trigger>
			<SelectPrimitive.Portal>
				<SelectPrimitive.Content
					position="popper"
					sideOffset={4}
					className="z-50 max-h-80 min-w-[var(--radix-select-trigger-width)] overflow-hidden border border-line bg-surface shadow-lg"
				>
					<SelectPrimitive.Viewport className="p-1">{children}</SelectPrimitive.Viewport>
				</SelectPrimitive.Content>
			</SelectPrimitive.Portal>
		</SelectPrimitive.Root>
	);
}

export function SelectItem({
	value,
	children,
	aside,
}: {
	value: string;
	children: ReactNode;
	aside?: ReactNode;
}) {
	return (
		<SelectPrimitive.Item
			value={value}
			className="relative flex cursor-default select-none items-center justify-between gap-4 px-3 py-2 text-base text-ink outline-none data-[highlighted]:bg-line/50"
		>
			<SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
			{aside ? <span className="tnum shrink-0 text-xs text-muted">{aside}</span> : null}
		</SelectPrimitive.Item>
	);
}
