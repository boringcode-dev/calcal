import * as SwitchPrimitive from "@radix-ui/react-switch";
import type { ReactNode } from "react";
import { cn } from "../lib/cn";

export interface SwitchProps {
	checked: boolean;
	onCheckedChange: (checked: boolean) => void;
	children: ReactNode;
	id?: string;
	className?: string;
}

export function Switch({ checked, onCheckedChange, children, id, className }: SwitchProps) {
	return (
		<label
			htmlFor={id}
			className={cn("flex cursor-pointer items-center gap-2 text-sm text-ink", className)}
		>
			<SwitchPrimitive.Root
				id={id}
				checked={checked}
				onCheckedChange={onCheckedChange}
				className="relative h-5 w-9 shrink-0 border border-line bg-line/50 data-[state=checked]:border-accent data-[state=checked]:bg-accent"
			>
				<SwitchPrimitive.Thumb className="block h-4 w-4 translate-x-0.5 bg-paper transition-transform data-[state=checked]:translate-x-[1.1rem]" />
			</SwitchPrimitive.Root>
			<span>{children}</span>
		</label>
	);
}
