import "server-only";
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { neon } from "@neondatabase/serverless";
import bcrypt from "bcryptjs";

const COOKIE = "biyodex_admin";
const SESSION_SECONDS = 60 * 60 * 8;
const secret = () => process.env.ADMIN_SESSION_SECRET || process.env.DATABASE_URL;

export class AdminAuthUnavailableError extends Error {
  constructor() { super("Admin access could not be checked because the database is unavailable."); }
}

export function hashAdminPassword(password: string, salt = randomBytes(16).toString("hex")) {
  return `scrypt:${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
}

export function verifyAdminPassword(password: string, encoded: string) {
  if (/^\$2[aby]\$/.test(encoded)) return bcrypt.compareSync(password, encoded);
  const [algorithm, salt, hash] = encoded.split(":");
  if (algorithm !== "scrypt" || !salt || !hash) return false;
  const expected = Buffer.from(hash, "hex");
  const actual = scryptSync(password, salt, expected.length);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

function signature(value: string) {
  if (!secret()) throw new Error("ADMIN_SESSION_SECRET is not configured");
  return createHmac("sha256", secret()!).update(value).digest("base64url");
}

export async function startAdminSession(userId: string) {
  const expires = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  const value = `${userId}.${expires}`;
  const session = `${value}.${signature(value)}`;
  (await cookies()).set(COOKIE, session, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
}

export async function clearAdminSession() {
  (await cookies()).delete(COOKIE);
}

export async function getAdminSession(): Promise<{ id: string; email: string; displayName: string | null } | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  if (!process.env.DATABASE_URL || !secret()) throw new AdminAuthUnavailableError();
  const [userId, expiry, supplied] = token.split(".");
  if (!userId || !expiry || !supplied || Number(expiry) < Math.floor(Date.now() / 1000)) return null;
  const expected = Buffer.from(signature(`${userId}.${expiry}`));
  const actual = Buffer.from(supplied);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;
  let rows;
  try {
    const sql = neon(process.env.DATABASE_URL);
    rows = await sql`SELECT id, email, name FROM "User" WHERE id = ${Number(userId)} AND lower(role::text) = 'admin' LIMIT 1`;
  } catch (error) {
    const details = typeof error === "object" && error !== null ? error as { code?: unknown; table?: unknown; column?: unknown } : {};
    console.warn("Admin role verification failed", { code: details.code, table: details.table, column: details.column });
    throw new AdminAuthUnavailableError();
  }
  const user = rows[0] as { id: number; email: string; name: string } | undefined;
  return user ? { id: String(user.id), email: user.email, displayName: user.name } : null;
}

export async function requireAdmin() {
  return getAdminSession();
}
