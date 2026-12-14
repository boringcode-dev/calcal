import { useCallback, useSyncExternalStore } from "react";
import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from "react";
import { cn } from "./lib/cn";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
const NAVIGATION_EVENT = "calcal:navigate";

function stripBase(pathname: string): string {
	if (BASE && pathname.startsWith(BASE)) {
		const rest = pathname.slice(BASE.length);
		return rest.startsWith("/") ? rest : `/${rest}`;
	}
	return pathname;
}

function withBase(path: string): string {
	const normalized = path.startsWith("/") ? path : `/${path}`;
	return `${BASE}${normalized}` || "/";
}

function subscribe(onChange: () => void): () => void {
	window.addEventListener("popstate", onChange);
	window.addEventListener(NAVIGATION_EVENT, onChange);
	return () => {
		window.removeEventListener("popstate", onChange);
		window.removeEventListener(NAVIGATION_EVENT, onChange);
	};
}

function getSnapshot(): string {
	return `${window.location.pathname}${window.location.search}`;
}

export interface RouteLocation {
	path: string;
	search: URLSearchParams;
}

export function useRoute(): RouteLocation {
	const snapshot = useSyncExternalStore(subscribe, getSnapshot, () => "/");
	const url = new URL(snapshot, window.location.origin);
	return {
		path: stripBase(url.pathname),
		search: url.searchParams,
	};
}

export function navigate(to: string, options?: { replace?: boolean }): void {
	const url = withBase(to);
	if (options?.replace) {
		window.history.replaceState(null, "", url);
	} else {
		window.history.pushState(null, "", url);
	}
	window.dispatchEvent(new Event(NAVIGATION_EVENT));
}

export function matchPath(pattern: string, path: string): Record<string, string> | null {
	const patternParts = pattern.split("/").filter(Boolean);
	const pathParts = path.split("/").filter(Boolean);
	if (patternParts.length !== pathParts.length) {
		return null;
	}
	const params: Record<string, string> = {};
	for (let index = 0; index < patternParts.length; index += 1) {
		const patternPart = patternParts[index] ?? "";
		const pathPart = pathParts[index] ?? "";
		if (patternPart.startsWith(":")) {
			params[patternPart.slice(1)] = decodeURIComponent(pathPart);
		} else if (patternPart !== pathPart) {
			return null;
		}
	}
	return params;
}

interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
	to: string;
	children: ReactNode;
}

export function Link({ to, className, onClick, children, ...props }: LinkProps) {
	const handleClick = useCallback(
		(event: MouseEvent<HTMLAnchorElement>) => {
			onClick?.(event);
			if (
				event.defaultPrevented ||
				event.button !== 0 ||
				event.metaKey ||
				event.ctrlKey ||
				event.shiftKey ||
				event.altKey
			) {
				return;
			}
			event.preventDefault();
			navigate(to);
		},
		[onClick, to],
	);

	return (
		<a href={withBase(to)} onClick={handleClick} className={cn(className)} {...props}>
			{children}
		</a>
	);
}
