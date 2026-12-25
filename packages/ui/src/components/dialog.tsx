import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { cn } from "../lib/cn";

export interface DialogProps {
	open: boolean;
	title: string;
	closeLabel: string;
	onClose: () => void;
	children: ReactNode;
	className?: string;
}

export function Dialog({ open, title, closeLabel, onClose, children, className }: DialogProps) {
	const dialogRef = useRef<HTMLDialogElement>(null);

	useEffect(() => {
		const dialog = dialogRef.current;
		if (!dialog) {
			return;
		}
		if (open && !dialog.open) {
			dialog.showModal();
		}
		if (!open && dialog.open) {
			dialog.close();
		}
	}, [open]);

	return (
		<dialog
			ref={dialogRef}
			onCancel={(event) => {
				event.preventDefault();
				onClose();
			}}
			onClose={() => {
				if (open) {
					onClose();
				}
			}}
			onClick={(event) => {
				if (event.target === dialogRef.current) {
					onClose();
				}
			}}
			className={cn(
				"m-auto max-h-[88vh] w-[calc(100%-1.5rem)] max-w-xl overflow-y-auto border border-line bg-surface p-0 text-ink backdrop:bg-ink/40",
				className,
			)}
		>
			<div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-line bg-surface px-4 py-3">
				<h2 className="m-0 text-xl">{title}</h2>
				<button
					type="button"
					onClick={onClose}
					aria-label={closeLabel}
					className="inline-flex h-9 w-9 items-center justify-center text-xl leading-none text-muted hover:text-ink sm:h-11 sm:w-11"
				>
					×
				</button>
			</div>
			<div className="p-4">{children}</div>
		</dialog>
	);
}
