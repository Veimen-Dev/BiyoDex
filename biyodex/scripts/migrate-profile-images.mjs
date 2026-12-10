import { neon } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required.");
const sql = neon(process.env.DATABASE_URL);
await sql`ALTER TABLE "Species" ADD COLUMN IF NOT EXISTS "profileImageUrl" text`;
await sql`ALTER TABLE "Species" ADD COLUMN IF NOT EXISTS "profileImageCaption" text`;
await sql`ALTER TABLE "Species" ADD COLUMN IF NOT EXISTS "profileImageCreator" text`;
await sql`ALTER TABLE "Species" ADD COLUMN IF NOT EXISTS "profileImageLicenseName" text`;
await sql`ALTER TABLE "Species" ADD COLUMN IF NOT EXISTS "profileImageLicenseUrl" text`;
await sql`ALTER TABLE "Species" ADD COLUMN IF NOT EXISTS "profileImageSourceUrl" text`;
console.log("Profile image columns are ready.");
