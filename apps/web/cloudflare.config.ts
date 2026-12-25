import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/worker.ts" with { type: "cf-worker" };

const LOCAL_D1_ID = "11111111-1111-4111-8111-111111111111";

export default defineConfig(({ mode }) => {
	const local = mode === "development" || mode === "test";
	return {
		worker: {
			name: "calcal",
			// Explicit so version previews always get a reachable *.workers.dev URL.
			previewUrls: true,
			compatibilityDate: "2026-12-14",
			entrypoint,
			assets: {
				notFoundHandling: "single-page-application",
				runWorkerFirst: [
					"/api/*",
					"/plan/api/*",
					"/lookup/api/*",
					"/sitemap.xml",
					"/robots.txt",
					"/plan/sitemap.xml",
					"/plan/robots.txt",
					"/lookup/sitemap.xml",
					"/lookup/robots.txt",
				],
			},
			domains: ["calcal.boringcode.dev"],
			env: {
				APP_VERSION: bindings.text(
					process.env.APP_VERSION ?? process.env.GITHUB_SHA?.slice(0, 7) ?? "dev",
				),
				DB: bindings.d1({
					name: "calcal",
					...(local ? { id: LOCAL_D1_ID } : {}),
				}),
			},
		},
	};
});
