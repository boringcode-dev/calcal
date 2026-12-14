import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/worker.ts" with { type: "cf-worker" };

const LOCAL_D1_ID = "11111111-1111-4111-8111-111111111111";

export default defineConfig(({ mode }) => {
	const local = mode === "development" || mode === "test";
	return {
		worker: {
			name: "calcal-an",
			compatibilityDate: "2026-12-14",
			entrypoint,
			assets: {
				basePath: "/an",
				notFoundHandling: "single-page-application",
				runWorkerFirst: ["/an/api/*", "/an/sitemap.xml", "/an/robots.txt"],
			},
			env: {
				DB: bindings.d1({
					name: "calcal",
					...(local ? { id: LOCAL_D1_ID } : {}),
				}),
			},
		},
	};
});
