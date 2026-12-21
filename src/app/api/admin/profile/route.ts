import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { auditLogs, profiles } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";
import { profileUpdateSchema } from "@/lib/security";

export async function PUT(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = profileUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const db = getDb();
  const [existing] = await db.select().from(profiles).limit(1);
  if (!existing) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  const [updated] = await db
    .update(profiles)
    .set({
      ...parsed.data,
      websiteUrl: parsed.data.websiteUrl || null,
      updatedAt: new Date(),
    })
    .where(eq(profiles.id, existing.id))
    .returning();

  await db.insert(auditLogs).values({
    adminEmail: session.email,
    action: "UPDATE_PROFILE",
    target: `profiles:${existing.id}`,
    details: "Updated bilingual profile",
  });

  return NextResponse.json({ ok: true, profile: updated });
}
