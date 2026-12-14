export function FieldError({ id, message }: { id: string; message?: string }) {
	if (!message) {
		return null;
	}
	return (
		<p id={id} className="mt-1 text-sm font-medium text-accent">
			{message}
		</p>
	);
}
