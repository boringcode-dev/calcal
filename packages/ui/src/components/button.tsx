import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "../lib/cn";

export const buttonVariants = cva(
	"inline-flex items-center justify-center gap-2 font-medium transition-colors disabled:pointer-events-none disabled:opacity-50",
	{
		variants: {
			variant: {
				primary: "bg-ink text-paper hover:bg-accent-strong",
				secondary: "border border-line bg-surface text-ink hover:border-ink",
				ghost: "text-ink hover:bg-line/40",
				link: "text-accent underline underline-offset-4 hover:text-accent-strong",
				danger: "bg-accent text-white hover:bg-accent-strong",
			},
			size: {
				sm: "h-9 px-3 text-sm sm:h-11 sm:px-4",
				md: "h-9 px-4 text-sm sm:h-11 sm:px-5 sm:text-base",
				lg: "h-11 px-5 text-base sm:h-12 sm:px-6",
				icon: "h-9 w-9 sm:h-11 sm:w-11",
			},
		},
		defaultVariants: {
			variant: "primary",
			size: "md",
		},
	},
);

export interface ButtonProps
	extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
	asChild?: boolean;
}

export function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
	const Component = asChild ? Slot : "button";
	return <Component className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
