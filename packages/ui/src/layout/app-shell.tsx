import { useLang } from "@calcal/i18n";
import type { ReactNode } from "react";
import { Footer } from "./footer";
import { Header } from "./header";
import type { AppId } from "./header";

export function AppShell({ current, children }: { current: AppId; children: ReactNode }) {
	const { t } = useLang();
	return (
		<div className="flex min-h-dvh flex-col">
			<a
				href="#main"
				className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:bg-ink focus:px-3 focus:py-2 focus:text-paper"
			>
				{t.common.skipToContent}
			</a>
			<Header current={current} />
			<main id="main" className="mx-auto min-h-dvh w-full max-w-5xl flex-1 px-4 py-8">
				{children}
			</main>
			<Footer current={current} />
		</div>
	);
}
