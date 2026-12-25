import { useLang } from "@calcal/i18n";
import type { Lang } from "@calcal/i18n";
import { cn } from "../lib/cn";

const OPTIONS: { value: Lang; labelKey: "vi" | "en" }[] = [
	{ value: "vi", labelKey: "vi" },
	{ value: "en", labelKey: "en" },
];

export function LangToggle() {
	const { lang, setLang, t } = useLang();
	return (
		<div
			role="group"
			aria-label={t.common.language}
			className="flex items-center border border-line bg-surface"
		>
			{OPTIONS.map((option) => (
				<button
					key={option.value}
					type="button"
					aria-pressed={lang === option.value}
					onClick={() => setLang(option.value)}
					className={cn(
						"inline-flex h-9 items-center px-2.5 text-xs font-semibold uppercase tracking-wider sm:h-11",
						lang === option.value ? "bg-ink text-paper" : "text-muted hover:text-ink",
					)}
				>
					{option.value.toUpperCase()}
					<span className="sr-only"> - {t.common[option.labelKey]}</span>
				</button>
			))}
		</div>
	);
}
