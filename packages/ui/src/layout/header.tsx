import { useLang } from "@calcal/i18n";
import { APP_URLS } from "../lib/urls";
import { Link } from "../router";
import { cn } from "../lib/cn";
import { LangToggle } from "./lang-toggle";
import { PwaControls } from "./pwa-controls";

export type AppId = "tinh" | "an" | "traCuu";

const NAV: { id: AppId; labelKey: "tinh" | "an" | "traCuu" }[] = [
	{ id: "tinh", labelKey: "tinh" },
	{ id: "an", labelKey: "an" },
	{ id: "traCuu", labelKey: "traCuu" },
];

export function Header({ current }: { current: AppId }) {
	const { t } = useLang();
	return (
		<header className="border-b border-ink pt-[env(safe-area-inset-top)]">
			<div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
				<Link
					to={APP_URLS.tinh}
					className="flex items-center gap-2.5 font-display text-2xl font-bold uppercase tracking-tight text-ink no-underline"
				>
					<svg viewBox="0 0 64 64" aria-hidden="true" className="h-9 w-9 shrink-0">
						<rect width="64" height="64" fill="#16130f" />
						<path
							d="M44.86 47.32A20 20 0 1 1 44.86 16.68"
							fill="none"
							stroke="#faf8f4"
							strokeWidth="5.5"
						/>
						<path
							d="M37.46 38.51A8.5 8.5 0 1 1 37.46 25.49"
							fill="none"
							stroke="#b00020"
							strokeWidth="7"
						/>
					</svg>
					CalCal
				</Link>
				<nav aria-label={t.nav.label} className="flex items-center gap-1">
					{NAV.map((item) => (
						<Link
							key={item.id}
							to={APP_URLS[item.id]}
							aria-current={current === item.id ? "page" : undefined}
							className={cn(
								"px-2.5 py-1.5 text-sm font-medium no-underline",
								current === item.id
									? "border-b-2 border-accent text-ink"
									: "text-muted hover:text-ink",
							)}
						>
							{t.nav[item.labelKey]}
						</Link>
					))}
					<PwaControls />
					<span className="ml-2">
						<LangToggle />
					</span>
				</nav>
			</div>
		</header>
	);
}
