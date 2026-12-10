import bcrypt from "bcryptjs";
import { neon } from "@neondatabase/serverless";

const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_INITIAL_PASSWORD;
if (!process.env.DATABASE_URL || !email || !password || password.length < 14) {
  throw new Error("Set DATABASE_URL, ADMIN_EMAIL, and ADMIN_INITIAL_PASSWORD (14+ characters) in .env.local before running this command.");
}
const passwordHash = await bcrypt.hash(password, 12);
const sql = neon(process.env.DATABASE_URL);
const [existing] = await sql`SELECT id, role FROM "User" WHERE lower(email) = ${email} LIMIT 1`;
if (existing && String(existing.role).toLowerCase() !== "admin") throw new Error("This account exists but is not an admin; refusing to change its role automatically.");
if (existing) {
  await sql`UPDATE "User" SET "passwordHash" = ${passwordHash}, name = COALESCE(name, 'BiyoDex Administrator') WHERE id = ${existing.id}`;
} else {
  await sql`INSERT INTO "User" (email, "passwordHash", name, role) VALUES (${email}, ${passwordHash}, 'BiyoDex Administrator', 'ADMIN'::"UserRole")`;
}
console.log(`Admin account provisioned for ${email}. Password value was not printed.`);
