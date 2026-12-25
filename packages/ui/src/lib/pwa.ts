import { useSyncExternalStore } from "react";

interface BeforeInstallPromptEvent extends Event {
	prompt: () => Promise<void>;
	userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

export interface PwaState {
	canInstall: boolean;
	updateAvailable: boolean;
	standalone: boolean;
	ios: boolean;
}

const INSTALL_DISMISSED_KEY = "calcal.pwa.installDismissed";
const UPDATE_CHECK_INTERVAL_MS = 5 * 60 * 1000;

let state: PwaState = {
	canInstall: false,
	updateAvailable: false,
	standalone: false,
	ios: false,
};
const listeners = new Set<() => void>();
let deferredPrompt: BeforeInstallPromptEvent | null = null;
let initialized = false;
let loadedVersion = "";
let checkingForUpdate = false;

function emit(next: Partial<PwaState>): void {
	state = { ...state, ...next };
	for (const listener of listeners) {
		listener();
	}
}

function subscribe(listener: () => void): () => void {
	listeners.add(listener);
	return () => listeners.delete(listener);
}

function getSnapshot(): PwaState {
	return state;
}

function isIosDevice(): boolean {
	const ua = navigator.userAgent;
	return (
		/iPad|iPhone|iPod/.test(ua) ||
		(navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
	);
}

function isStandaloneDisplay(): boolean {
	return (
		window.matchMedia?.("(display-mode: standalone)")?.matches === true ||
		(navigator as Navigator & { standalone?: boolean }).standalone === true
	);
}

export function installPromptDismissed(): boolean {
	try {
		return localStorage.getItem(INSTALL_DISMISSED_KEY) === "true";
	} catch {
		return false;
	}
}

export function dismissInstallPrompt(): void {
	try {
		localStorage.setItem(INSTALL_DISMISSED_KEY, "true");
	} catch {
		// Persisting the dismissal is best-effort.
	}
	emit({ canInstall: false });
}

export async function promptInstall(): Promise<boolean> {
	const prompt = deferredPrompt;
	if (!prompt) {
		return false;
	}
	deferredPrompt = null;
	try {
		await prompt.prompt();
		const choice = await prompt.userChoice;
		emit({ canInstall: false });
		return choice.outcome === "accepted";
	} catch {
		emit({ canInstall: false });
		return false;
	}
}

export function initPwa(appVersion: string, isProduction: boolean): void {
	if (initialized) {
		return;
	}
	initialized = true;
	const standalone = isStandaloneDisplay();
	const ios = isIosDevice();
	emit({ standalone, ios });

	if (!standalone && !installPromptDismissed()) {
		if (ios) {
			emit({ canInstall: true });
		}
		window.addEventListener("beforeinstallprompt", (event) => {
			event.preventDefault();
			deferredPrompt = event as BeforeInstallPromptEvent;
			if (!installPromptDismissed()) {
				emit({ canInstall: true });
			}
		});
		window.addEventListener("appinstalled", () => {
			deferredPrompt = null;
			emit({ canInstall: false });
		});
	}

	loadedVersion = appVersion;
	if (isProduction && "serviceWorker" in navigator) {
		window.addEventListener("load", () => {
			navigator.serviceWorker
				.register("/service-worker.js", { updateViaCache: "none" })
				.then((registration) => registration.update().catch(() => undefined))
				.catch(() => undefined);
		});
	}

	if (isProduction && appVersion !== "dev") {
		const checkForUpdate = async () => {
			if (checkingForUpdate || document.visibilityState !== "visible") {
				return;
			}
			checkingForUpdate = true;
			try {
				const response = await fetch("/api/version", { cache: "no-store" });
				if (!response.ok) {
					return;
				}
				const payload = (await response.json()) as { version?: unknown };
				if (
					typeof payload.version === "string" &&
					payload.version !== "" &&
					payload.version !== loadedVersion
				) {
					emit({ updateAvailable: true });
				}
			} catch {
				// Offline or network failure; retry on the next visibility event.
			} finally {
				checkingForUpdate = false;
			}
		};
		window.addEventListener("pageshow", () => {
			void checkForUpdate();
		});
		document.addEventListener("visibilitychange", () => {
			if (document.visibilityState === "visible") {
				void checkForUpdate();
			}
		});
		window.setInterval(() => {
			void checkForUpdate();
		}, UPDATE_CHECK_INTERVAL_MS);
		void checkForUpdate();
	}
}

export function dismissLaunchVeil(): void {
	const veil = document.querySelector<HTMLElement>("[data-boot-veil]");
	if (!veil) {
		return;
	}
	const remove = () => veil.remove();
	const reveal = () => {
		veil.classList.add("is-ready");
		if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
			remove();
			return;
		}
		veil.addEventListener("transitionend", remove, { once: true });
		window.setTimeout(remove, 600);
	};
	requestAnimationFrame(() => requestAnimationFrame(reveal));
}

export function usePwaState(): PwaState {
	return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
