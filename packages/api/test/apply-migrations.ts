import { env } from "cloudflare:workers";
import { applyD1Migrations } from "cloudflare:test";
import { beforeAll } from "vitest";

interface TestMigration {
	name: string;
	queries: string[];
}

beforeAll(async () => {
	const migrations = (env as unknown as { TEST_MIGRATIONS: TestMigration[] }).TEST_MIGRATIONS;
	await applyD1Migrations(
		env.DB,
		migrations.filter((migration) => migration.name.startsWith("0001_")),
	);
});
