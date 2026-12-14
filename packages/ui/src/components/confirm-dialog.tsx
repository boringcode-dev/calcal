import { useEffect, useRef } from "react";
import { Button } from "./button";

export interface ConfirmDialogProps {
	open: boolean;
	title: string;
	description?: string;
	confirmLabel: string;
	cancelLabel: string;
	destructive?: boolean;
	onConfirm: () => void;
	onCancel: () => void;
}

export function ConfirmDialog({
	open,
	title,
	description,
	confirmLabel,
	cancelLabel,
	destructive = false,
	onConfirm,
	onCancel,
}: ConfirmDialogProps) {
	const dialogRef = useRef<HTMLDialogElement>(null);
	const confirmedRef = useRef(false);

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
				onCancel();
			}}
			onClose={() => {
				if (confirmedRef.current) {
					confirmedRef.current = false;
					return;
				}
				onCancel();
			}}
			className="max-w-md border border-line bg-surface p-6 text-ink backdrop:bg-ink/40"
		>
			<h2 className="m-0 text-xl">{title}</h2>
			{description ? <p className="mt-2 text-sm text-muted">{description}</p> : null}
			<div className="mt-6 flex justify-end gap-2">
				<Button type="button" variant="secondary" size="sm" onClick={onCancel}>
					{cancelLabel}
				</Button>
				<Button
					type="button"
					variant={destructive ? "danger" : "primary"}
					size="sm"
					onClick={() => {
						confirmedRef.current = true;
						onConfirm();
					}}
				>
					{confirmLabel}
				</Button>
			</div>
		</dialog>
	);
}
