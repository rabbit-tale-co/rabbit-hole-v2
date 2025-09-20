import type { Config } from "drizzle-kit";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
	throw new Error("Missing DATABASE_URL environment variable");
}

export default {
	schema: "./src/db/schema/rabbit_hole.ts",
	out: "./src/db/migrations",
	dialect: "postgresql",
	schemaFilter: ["rabbit_hole"],
	dbCredentials: {
		url: databaseUrl,
	},
} satisfies Config;
