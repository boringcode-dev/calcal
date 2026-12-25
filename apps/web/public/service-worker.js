const VERSION = "v1";
const SHELL_CACHE = `calcal-shell-${VERSION}`;
const API_CACHE = `calcal-api-${VERSION}`;
const SHELL_ASSETS = [
	"/",
	"/favicon.svg",
	"/site.webmanifest",
	"/boot-init.js",
	"/apple-touch-icon.png",
	"/icon-192.png",
	"/icon-512.png",
	"/icon-maskable-192.png",
	"/icon-maskable-512.png",
];
const STATIC_ASSETS = new Set(SHELL_ASSETS);

self.addEventListener("install", (event) => {
	event.waitUntil(
		(async () => {
			const cache = await caches.open(SHELL_CACHE);
			const assets = new Set(SHELL_ASSETS);
			try {
				const response = await fetch("/", { cache: "reload" });
				if (response.ok) {
					await cache.put("/", response.clone());
					const html = await response.text();
					const htmlAssets = [...html.matchAll(/(?:src|href)="([^"]+)"/g)]
						.map((match) => match[1])
						.filter((url) => url.startsWith("/assets/"));
					for (const asset of htmlAssets) {
						assets.add(asset);
						if (!asset.endsWith(".css")) {
							continue;
						}
						try {
							const css = await (await fetch(asset, { cache: "reload" })).text();
							for (const match of css.matchAll(/url\(([^)]+)\)/g)) {
								const raw = match[1].trim().replace(/^['"]|['"]$/g, "");
								if (
									raw === "" ||
									raw.startsWith("data:") ||
									raw.startsWith("http:") ||
									raw.startsWith("https:") ||
									raw.startsWith("//")
								) {
									continue;
								}
								const resolved = new URL(raw, new URL(asset, self.location.origin)).pathname;
								if (resolved.startsWith("/assets/")) {
									assets.add(resolved);
								}
							}
						} catch {
							// A missing stylesheet should not block the shell install.
						}
					}
				}
			} catch {
				// Fall back to the public shell assets if the page fetch fails.
			}
			await Promise.all(
				[...assets].map(async (asset) => {
					if (asset === "/" || (await cache.match(asset))) {
						return;
					}
					try {
						const response = await fetch(asset, { cache: "reload" });
						if (response.ok) {
							await cache.put(asset, response);
						}
					} catch {
						// Best-effort precache; online visits still fill the cache at runtime.
					}
				}),
			);
		})(),
	);
	self.skipWaiting();
});

self.addEventListener("activate", (event) => {
	event.waitUntil(
		(async () => {
			const keys = await caches.keys();
			await Promise.all(
				keys
					.filter((key) => key.startsWith("calcal-") && ![SHELL_CACHE, API_CACHE].includes(key))
					.map((key) => caches.delete(key)),
			);
			if (self.registration.navigationPreload) {
				await self.registration.navigationPreload.enable();
			}
			await self.clients.claim();
		})(),
	);
});

self.addEventListener("message", (event) => {
	if (event.data && event.data.type === "SKIP_WAITING") {
		self.skipWaiting();
	}
});

self.addEventListener("fetch", (event) => {
	const { request } = event;
	if (request.method !== "GET") {
		return;
	}
	const url = new URL(request.url);
	if (url.origin !== self.location.origin) {
		return;
	}
	if (url.pathname === "/api/version") {
		return;
	}
	if (request.mode === "navigate") {
		event.respondWith(handleNavigation(event));
		return;
	}
	if (url.pathname.startsWith("/api/v1/")) {
		event.respondWith(handleApi(request));
		return;
	}
	if (
		url.pathname.startsWith("/assets/") ||
		url.pathname.startsWith("/manifest-assets/") ||
		url.pathname.startsWith("/shortcuts/") ||
		STATIC_ASSETS.has(url.pathname)
	) {
		event.respondWith(handleStatic(request));
	}
});

async function handleNavigation(event) {
	const cache = await caches.open(SHELL_CACHE);
	try {
		const preloaded = await event.preloadResponse;
		const response = preloaded ?? (await fetch(event.request));
		if (response.ok) {
			const contentType = response.headers.get("content-type") ?? "";
			if (contentType.includes("text/html")) {
				await cache.put("/", response.clone()).catch(() => {});
			}
		}
		return response;
	} catch {
		return (await cache.match("/")) || Response.error();
	}
}

async function handleApi(request) {
	const cache = await caches.open(API_CACHE);
	try {
		const response = await fetch(request);
		if (response.ok) {
			await cache.put(request, response.clone()).catch(() => {});
		} else if (response.status >= 500) {
			const cached = await cache.match(request);
			if (cached) {
				return cached;
			}
		}
		return response;
	} catch {
		const cached = await cache.match(request);
		if (cached) {
			return cached;
		}
		return new Response(
			JSON.stringify({
				type: "about:blank",
				title: "Offline",
				status: 503,
				detail: "Offline and not cached",
			}),
			{
				status: 503,
				headers: {
					"Content-Type": "application/problem+json; charset=UTF-8",
					"Cache-Control": "no-store",
				},
			},
		);
	}
}

async function handleStatic(request) {
	const cache = await caches.open(SHELL_CACHE);
	const cached = await cache.match(request, { ignoreSearch: true });
	if (cached) {
		return cached;
	}
	const response = await fetch(request);
	if (response.ok) {
		await cache.put(request, response.clone()).catch(() => {});
	}
	return response;
}
