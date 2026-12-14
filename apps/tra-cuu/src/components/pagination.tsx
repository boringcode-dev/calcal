import { useLang } from "@calcal/i18n";
import { Button } from "@calcal/ui";

export function Pagination({
	page,
	pageCount,
	onChange,
}: {
	page: number;
	pageCount: number;
	onChange: (page: number) => void;
}) {
	const { t } = useLang();
	if (pageCount <= 1) {
		return null;
	}
	return (
		<nav aria-label={t.common.page} className="mt-6 flex items-center justify-between gap-3">
			<Button
				type="button"
				variant="secondary"
				size="sm"
				disabled={page <= 1}
				onClick={() => onChange(page - 1)}
			>
				{t.common.previous}
			</Button>
			<p className="tnum m-0 text-sm text-muted">
				{t.common.page} {page} / {pageCount}
			</p>
			<Button
				type="button"
				variant="secondary"
				size="sm"
				disabled={page >= pageCount}
				onClick={() => onChange(page + 1)}
			>
				{t.common.nextPage}
			</Button>
		</nav>
	);
}
