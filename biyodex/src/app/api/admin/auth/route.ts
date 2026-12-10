import { neon } from "@neondatabase/serverless";
import { NextResponse } from "next/server";
import { startAdminSession, verifyAdminPassword } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return NextResponse.json({ error: "Cross-origin sign-in is blocked." }, { status: 403 });
  if (!process.env.DATABASE_URL) return NextResponse.json({ error: "Admin access is not configured." }, { status: 503 });
  let data: { email?: string; password?: string };
  try { data = await request.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  const email = data.email?.trim().toLowerCase() ?? "";
  const password = data.password ?? "";
  if (!email || password.length < 14 || password.length > 200) return NextResponse.json({ error: "Enter your admin email and password (at least 14 characters)." }, { status: 400 });
  try {
    const sql = neon(process.env.DATABASE_URL);
    const rows = await sql`SELECT id, email, name, "passwordHash", role FROM "User" WHERE lower(email) = ${email} LIMIT 1` as Array<{ id: number; email: string; name: string; passwordHash: string; role: string }>;
    const user = rows[0];
    if (!user || user.role.toLowerCase() !== "admin" || !verifyAdminPassword(password, user.passwordHash)) return NextResponse.json({ error: "Invalid credentials or this account is not an administrator." }, { status: 401 });
    await startAdminSession(String(user.id));
    const response = NextResponse.json({ ok: true, displayName: user.name || user.email });
    response.headers.set("Cache-Control", "no-store");
    return response;
  } catch { return NextResponse.json({ error: "Admin sign in is unavailable. Check the database setup." }, { status: 503 }); }
}
