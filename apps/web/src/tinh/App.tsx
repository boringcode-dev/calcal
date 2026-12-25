import { useEffect } from "react";
import { useLang } from "@calcal/i18n";
import { AppShell, ErrorState, LoadingState, setPageMeta } from "@calcal/ui";
import { Calculator } from "./Calculator";
import { useMeta } from "./lib/hooks";

export function App() {
	const { t } = useLang();
	const meta = useMeta();

	useEffect(() => {
		setPageMeta(t.calc.title, t.calc.intro);
	}, [t]);

	return (
		<AppShell current="tinh">
			<h1 className="mt-0 text-4xl">{t.calc.title}</h1>
			<p className="max-w-prose text-muted">{t.calc.intro}</p>
			<div className="mt-6">
				{meta.status === "loading" ? <LoadingState /> : null}
				{meta.status === "error" ? <ErrorState onRetry={meta.reload} /> : null}
				{meta.status === "ready" ? <Calculator meta={meta.data} /> : null}
			</div>
		</AppShell>
	);
}
