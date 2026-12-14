import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { en } from "./en";
import { vi } from "./vi";
import type { Dict } from "./vi";

export type Lang = "vi" | "en";

export const LANG_STORAGE_KEY = "calcal.lang";
const LANG_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

const DICTS: Record<Lang, Dict> = { vi, en };

interface LangContextValue {
	lang: Lang;
	setLang: (lang: Lang) => void;
	t: Dict;
}

const LangContext = createContext<LangContextValue | null>(null);

function isLang(value: string | null | undefined): value is Lang {
	return value === "vi" || value === "en";
}

function readCookieLang(): Lang | null {
	try {
		const prefix = `${LANG_STORAGE_KEY}=`;
		for (const part of document.cookie.split("; ")) {
			if (!part.startsWith(prefix)) {
				continue;
			}
			const value = decodeURIComponent(part.slice(prefix.length));
			return isLang(value) ? value : null;
		}
	} catch {
		// Cookies can be unavailable in embedded or hardened contexts.
	}
	return null;
}

export function getStoredLang(): Lang | null {
	const fromCookie = readCookieLang();
	if (fromCookie) {
		return fromCookie;
	}
	try {
		const stored = localStorage.getItem(LANG_STORAGE_KEY);
		return isLang(stored) ? stored : null;
	} catch {
		// localStorage can be unavailable in private or embedded contexts.
		return null;
	}
}

export function storeLang(lang: Lang): void {
	try {
		localStorage.setItem(LANG_STORAGE_KEY, lang);
	} catch {
		// Persisting the preference is best-effort.
	}
	try {
		const secure = window.location.protocol === "https:" ? "; Secure" : "";
		document.cookie = `${LANG_STORAGE_KEY}=${lang}; Path=/; Max-Age=${LANG_COOKIE_MAX_AGE}; SameSite=Lax${secure}`;
	} catch {
		// Cookie writes are best-effort.
	}
}

function readUrlLang(): Lang | null {
	try {
		const candidate = new URLSearchParams(window.location.search).get("lang");
		return candidate === "vi" || candidate === "en" ? candidate : null;
	} catch {
		return null;
	}
}

function readInitialLang(): Lang {
	const fromUrl = readUrlLang();
	if (fromUrl) {
		storeLang(fromUrl);
		return fromUrl;
	}
	return getStoredLang() ?? "vi";
}

export function LangProvider({ children }: { children: ReactNode }) {
	const [lang, setLangState] = useState<Lang>(readInitialLang);

	const setLang = useCallback((next: Lang) => {
		setLangState(next);
		storeLang(next);
	}, []);

	useEffect(() => {
		document.documentElement.lang = lang;
	}, [lang]);

	useEffect(() => {
		const syncStoredLang = () => {
			const stored = getStoredLang();
			if (stored) {
				setLangState(stored);
			}
		};
		window.addEventListener("pageshow", syncStoredLang);
		return () => window.removeEventListener("pageshow", syncStoredLang);
	}, []);

	useEffect(() => {
		try {
			const url = new URL(window.location.href);
			if (url.searchParams.has("lang")) {
				url.searchParams.delete("lang");
				window.history.replaceState(
					window.history.state,
					"",
					`${url.pathname}${url.search}${url.hash}`,
				);
			}
		} catch {
			// Cleaning the URL is best-effort.
		}
	}, []);

	const value = useMemo<LangContextValue>(
		() => ({ lang, setLang, t: DICTS[lang] }),
		[lang, setLang],
	);

	return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang(): LangContextValue {
	const value = useContext(LangContext);
	if (!value) {
		throw new Error("useLang must be used inside LangProvider");
	}
	return value;
}

export { vi, en };
export type { Dict };
