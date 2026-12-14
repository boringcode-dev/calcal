import { bindings, defineConfig, triggers } from "cf/config";
import * as entrypoint from "./src/worker.ts" with { type: "cf-worker" };

const LOCAL_D1_ID = "11111111-1111-4111-8111-111111111111";

export default defineConfig(({ mode }) => {
	const local = mode === "development" || mode === "test";
	return {
		worker: {
			name: "calcal-plan",
			compatibilityDate: "2026-12-14",
			entrypoint,
			assets: {
				basePath: "/plan",
				notFoundHandling: "single-page-application",
				runWorkerFirst: ["/plan/api/*", "/plan/sitemap.xml", "/plan/robots.txt"],
			},
			triggers: [
				triggers.fetch({
					pattern: "calcal.boringcode.dev/plan/*",
					zone: "boringcode.dev",
				}),
			],
			env: {
				DB: bindings.d1({
					name: "calcal",
					...(local ? { id: LOCAL_D1_ID } : {}),
				}),
			},
		},
	};
});
