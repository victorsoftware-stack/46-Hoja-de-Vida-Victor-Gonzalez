import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { contactMessages } from "@/db/schema";
import { checkRateLimit, contactSchema, hashIp } from "@/lib/security";

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const ipHashed = hashIp(ip);

    const rate = checkRateLimit(`contact:${ipHashed}`, 5, 10 * 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "rate_limited", message: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "invalid_json" }, { status: 400 });
    }

    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "validation_error", issues: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // Honeypot triggered: silently accept without persisting to avoid tipping off bots
    if (data.website && data.website.trim().length > 0) {
      return NextResponse.json({ ok: true, id: 0 }, { status: 201 });
    }

    const db = getDb();
    const [inserted] = await db
      .insert(contactMessages)
      .values({
        name: data.name,
        email: data.email,
        company: data.company || null,
        opportunityType: data.opportunityType,
        message: data.message,
        locale: data.locale,
        status: "unread",
        ipHash: ipHashed,
      })
      .returning();

    // Optional Free Tier Resend email notification
    if (process.env.RESEND_API_KEY && process.env.CONTACT_NOTIFY_EMAIL) {
      try {
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: "CV Portfolio <onboarding@resend.dev>",
            to: [process.env.CONTACT_NOTIFY_EMAIL],
            subject: `[CV Contact] ${data.opportunityType} - ${data.name}`,
            text: `From: ${data.name} (${data.email})\nCompany: ${data.company || "N/A"}\n\n${data.message}`,
          }),
        });
      } catch {
        // Ignore email delivery errors so DB persistence succeeds
      }
    }

    return NextResponse.json({ ok: true, id: inserted?.id }, { status: 201 });
  } catch (err) {
    console.error("Contact API error:", err);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}
