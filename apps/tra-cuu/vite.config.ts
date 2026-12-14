import { fileURLToPath } from "node:url";
import { cspPlugin } from "@calcal/config/vite-csp";
import { cloudflare } from "@cloudflare/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
	base: "/tra-cuu/",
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
		port: 5175,
		strictPort: true,
	},
});
