import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { analyticsEvents } from "@/db/schema";
import { getPublicCvData } from "@/lib/cv-service";
import { generateAtsCvPdf } from "@/lib/pdf-generator";
import { checkRateLimit, hashIp } from "@/lib/security";
import type { Locale } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const rate = checkRateLimit(`pdf:${hashIp(ip)}`, 20, 60_000);
  if (!rate.allowed) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const localeParam = request.nextUrl.searchParams.get("locale");
  const locale: Locale = localeParam === "en" ? "en" : "es";

  const cvData = await getPublicCvData();
  const pdfBytes = await generateAtsCvPdf(cvData, locale);

  if (process.env.DATABASE_URL) {
    try {
      const db = getDb();
      await db.insert(analyticsEvents).values({
        eventType: "cv_download",
        locale,
        meta: "ats-pdf",
      });
    } catch {
      // Non-blocking analytics failure
    }
  }

  const filename =
    locale === "es"
      ? "Victor-Gonzalez-CV-ES.pdf"
      : "Victor-Gonzalez-CV-EN.pdf";

  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
