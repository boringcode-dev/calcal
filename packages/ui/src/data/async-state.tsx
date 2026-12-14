import { useLang } from "@calcal/i18n";
import { Button } from "../components/button";

export function LoadingState() {
	const { t } = useLang();
	return (
		<p role="status" className="py-12 text-center text-muted">
			{t.common.loading}
		</p>
	);
}

export function ErrorState({ onRetry }: { onRetry: () => void }) {
	const { t } = useLang();
	return (
		<div role="alert" className="border border-line bg-surface p-6">
			<h2 className="m-0 text-xl">{t.common.errorTitle}</h2>
			<p className="mt-1 text-sm text-muted">{t.common.errorBody}</p>
			<Button type="button" variant="secondary" size="sm" className="mt-4" onClick={onRetry}>
				{t.common.retry}
			</Button>
		</div>
	);
}
