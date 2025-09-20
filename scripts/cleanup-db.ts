import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { sql } from "drizzle-orm";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error("❌ Missing DATABASE_URL environment variable");
  console.log("💡 You can set it in a .env file or pass it directly:");
  console.log("   DATABASE_URL=your_url bun run db:cleanup");
  process.exit(1);
}

const client = postgres(connectionString, { prepare: false });
const db = drizzle(client);

async function cleanupDatabase() {
  try {
    console.log("🧹 Starting database cleanup...");

    // Drop schemas if they exist
    console.log("📦 Dropping schemas...");
    await db.execute(sql`DROP SCHEMA IF EXISTS rabbitHole CASCADE`);
    await db.execute(sql`DROP SCHEMA IF EXISTS social_art CASCADE`);
    await db.execute(sql`DROP SCHEMA IF EXISTS "social-art" CASCADE`);

    console.log("✅ Schemas dropped successfully");

    // Delete all auth users from Supabase auth schema
    console.log("👥 Cleaning up auth users...");
    await db.execute(sql`DELETE FROM auth.users`);
    await db.execute(sql`DELETE FROM auth.identities`);
    await db.execute(sql`DELETE FROM auth.sessions`);
    await db.execute(sql`DELETE FROM auth.refresh_tokens`);
    await db.execute(sql`DELETE FROM auth.mfa_factors`);
    await db.execute(sql`DELETE FROM auth.mfa_challenges`);

    console.log("✅ Auth users cleaned up successfully");

    // Reset sequences
    console.log("🔄 Resetting sequences...");
    await db.execute(sql`SELECT setval(pg_get_serial_sequence('auth.users', 'id'), 1, false)`);

    console.log("✅ Sequences reset successfully");

    console.log("🎉 Database cleanup completed successfully!");

  } catch (error) {
    console.error("❌ Error during cleanup:", error);
    throw error;
  } finally {
    await client.end();
  }
}

// Run cleanup if this script is executed directly
if (require.main === module) {
  cleanupDatabase()
    .then(() => {
      console.log("✅ Cleanup script completed");
      process.exit(0);
    })
    .catch((error) => {
      console.error("❌ Cleanup script failed:", error);
      process.exit(1);
    });
}

export { cleanupDatabase };
