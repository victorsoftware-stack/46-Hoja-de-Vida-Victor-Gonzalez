import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { analyticsEvents } from "@/db/schema";
import { checkRateLimit, hashIp, sanitizeText } from "@/lib/security";

const eventSchema = z.object({
  eventType: z.enum(["page_view", "project_view"]),
  locale: z.enum(["es", "en"]).default("es"),
  meta: z.string().max(120).optional().transform((v) => (v ? sanitizeText(v) : undefined)),
});

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const rate = checkRateLimit(`analytics:${hashIp(ip)}`, 30, 60_000);
  if (!rate.allowed) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = eventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_event" }, { status: 400 });
  }

  if (process.env.DATABASE_URL) {
    try {
      const db = getDb();
      await db.insert(analyticsEvents).values({
        eventType: parsed.data.eventType,
        locale: parsed.data.locale,
        meta: parsed.data.meta ?? null,
      });
    } catch {
      // Non-blocking
    }
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}
