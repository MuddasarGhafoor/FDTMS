// lib/db.js
import { neon } from "@neondatabase/serverless";

const connectionString = process.env.DATABASE_URL_UNPOOLED;

if (!connectionString) {
  throw new Error("DATABASE_URL_UNPOOLED environment variable is not set");
}

const sql = neon(connectionString);

// Main query function (used everywhere in your code)
export async function runQuery(query, params = []) {
  try {
    const result = await sql.query(query, params);

    // Neon returns array directly OR object depending on version
    return Array.isArray(result) ? result : (result.rows ?? []);
  } catch (error) {
    console.error("Database query error:", error);
    console.error("Query:", query);
    console.error("Params:", params);
    throw error;
  }
}

// Optional: For commands that don't return rows (INSERT/UPDATE/DELETE)
export async function runCommand(query, params = []) {
  try {
    const result = await sql(query, params);
    return result;
  } catch (error) {
    console.error("Database command error:", error);
    throw error;
  }
}

export { sql };