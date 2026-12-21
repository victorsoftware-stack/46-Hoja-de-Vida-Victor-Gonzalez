import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { auditLogs, experiences } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";
import { experienceInputSchema } from "@/lib/security";

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = experienceInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const db = getDb();
  const [created] = await db
    .insert(experiences)
    .values({
      ...parsed.data,
      endDate: parsed.data.isCurrent ? null : parsed.data.endDate || null,
    })
    .returning();

  await db.insert(auditLogs).values({
    adminEmail: session.email,
    action: "CREATE_EXPERIENCE",
    target: `experiences:${created.id}`,
    details: `Created experience at ${created.company}`,
  });

  return NextResponse.json({ ok: true, experience: created }, { status: 201 });
}
