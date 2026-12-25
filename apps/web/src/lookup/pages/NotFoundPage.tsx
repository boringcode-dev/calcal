import { useEffect } from "react";
import { useLang } from "@calcal/i18n";
import { Link, setPageMeta } from "@calcal/ui";

export function NotFoundPage() {
	const { t } = useLang();

	useEffect(() => {
		setPageMeta(`${t.lookup.notFound} | CalCal`, t.lookup.notFound);
	}, [t]);

	return (
		<div>
			<h1 className="mt-0 text-4xl">{t.lookup.notFound}</h1>
			<Link to="/lookup/" className="text-accent underline underline-offset-4">
				{t.lookup.backHome}
			</Link>
		</div>
	);
}
