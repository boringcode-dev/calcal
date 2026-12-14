import { useLang } from "@calcal/i18n";
import { APP_URLS, withLang } from "../lib/urls";
import type { AppId } from "./header";

export function Footer({ current }: { current: AppId }) {
	const { t, lang } = useLang();
	return (
		<footer className="mt-16 border-t border-line">
			<div className="mx-auto grid max-w-5xl gap-3 px-4 py-8 text-sm text-muted sm:grid-cols-2">
				<div>
					<p className="m-0 font-display text-lg font-semibold text-ink">
						{t.brand} — {t.tagline}
					</p>
					<p className="mt-2 max-w-prose">{t.common.footerNote}</p>
				</div>
				<div className="sm:text-right">
					<p className="m-0">{t.common.disclaimer}</p>
					<a
						href={withLang(`${APP_URLS.traCuu}nguon`, lang)}
						className="mt-2 inline-block text-accent underline underline-offset-4"
					>
						{t.common.sources}
						{current === "traCuu" ? "" : " ↗"}
					</a>
				</div>
			</div>
		</footer>
	);
}
