import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { adminUsers, auditLogs } from "@/db/schema";
import { seedDatabase } from "@/db/seed";
import { createSessionToken, getSessionCookieOptions } from "@/lib/auth";
import { checkRateLimit, hashIp, loginSchema } from "@/lib/security";

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const rate = checkRateLimit(`login:${hashIp(ip)}`, 10, 15 * 60_000);
    if (!rate.allowed) {
      return NextResponse.json({ error: "Too many login attempts" }, { status: 429 });
    }

    const body = await request.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid credentials format" }, { status: 400 });
    }

    const db = getDb();
    let [user] = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.email, parsed.data.email))
      .limit(1);

    if (!user) {
      // Ensure initial admin exists if DB was fresh
      await seedDatabase();
      [user] = await db
        .select()
        .from(adminUsers)
        .where(eq(adminUsers.email, parsed.data.email))
        .limit(1);
    }

    if (!user) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    const token = await createSessionToken({ email: user.email, name: user.name });
    await db.insert(auditLogs).values({
      adminEmail: user.email,
      action: "LOGIN",
      target: "admin_session",
      details: "Admin signed in",
    });

    const response = NextResponse.json({
      ok: true,
      user: { email: user.email, name: user.name },
    });
    response.cookies.set(getSessionCookieOptions().name, token, getSessionCookieOptions());
    return response;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Authentication failed" }, { status: 500 });
  }
}
