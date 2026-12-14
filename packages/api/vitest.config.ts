import { fileURLToPath } from "node:url";
import { cloudflareTest, readD1Migrations } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

const migrationsPath = fileURLToPath(new URL("../../migrations", import.meta.url));

export default defineConfig(async () => {
	const migrations = await readD1Migrations(migrationsPath);
	return {
		plugins: [
			cloudflareTest({
				config: true,
				miniflare: {
					bindings: { TEST_MIGRATIONS: migrations },
				},
			}),
		],
		test: {
			include: ["test/**/*.test.ts"],
			setupFiles: ["./test/apply-migrations.ts"],
			passWithNoTests: true,
		},
	};
});
