import * as TabsPrimitive from "@radix-ui/react-tabs";
import type { ReactNode } from "react";
import { cn } from "../lib/cn";

export interface TabItem {
	value: string;
	label: string;
	content: ReactNode;
}

export function Tabs({
	value,
	onValueChange,
	items,
	ariaLabel,
}: {
	value: string;
	onValueChange: (value: string) => void;
	items: TabItem[];
	ariaLabel: string;
}) {
	return (
		<TabsPrimitive.Root value={value} onValueChange={onValueChange}>
			<TabsPrimitive.List
				aria-label={ariaLabel}
				className="flex flex-wrap gap-1 border-b border-line"
			>
				{items.map((item) => (
					<TabsPrimitive.Trigger
						key={item.value}
						value={item.value}
						className={cn(
							"-mb-px border-b-2 border-transparent px-3 py-2 text-sm font-medium text-muted hover:text-ink data-[state=active]:border-accent data-[state=active]:text-ink",
						)}
					>
						{item.label}
					</TabsPrimitive.Trigger>
				))}
			</TabsPrimitive.List>
			{items.map((item) => (
				<TabsPrimitive.Content key={item.value} value={item.value} className="pt-4">
					{item.content}
				</TabsPrimitive.Content>
			))}
		</TabsPrimitive.Root>
	);
}
