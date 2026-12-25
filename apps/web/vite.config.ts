import { fileURLToPath } from "node:url";
import { cspPlugin } from "@calcal/config/vite-csp";
import { cloudflare } from "@cloudflare/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const appVersion = process.env.APP_VERSION ?? process.env.GITHUB_SHA?.slice(0, 7) ?? "dev";

export default defineConfig({
	base: "/",
	define: {
		__APP_VERSION__: JSON.stringify(appVersion),
	},
	plugins: [
		react(),
		tailwindcss(),
		cloudflare({ persistState: { path: "../../.cloudflare/state" } }),
		cspPlugin(),
	],
	resolve: {
		alias: {
			"@": fileURLToPath(new URL("./src", import.meta.url)),
		},
	},
	server: {
		port: 5173,
		strictPort: true,
	},
});
