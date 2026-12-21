import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { auditLogs, projects } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";
import { projectInputSchema } from "@/lib/security";

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = projectInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const db = getDb();
  const [created] = await db
    .insert(projects)
    .values({
      ...parsed.data,
      liveUrl: parsed.data.liveUrl || null,
      repoUrl: parsed.data.repoUrl || null,
      imageUrl: parsed.data.imageUrl || "/projects/neonpulse.svg",
    })
    .returning();

  await db.insert(auditLogs).values({
    adminEmail: session.email,
    action: "CREATE_PROJECT",
    target: `projects:${created.id}`,
    details: `Created project ${created.slug}`,
  });

  return NextResponse.json({ ok: true, project: created }, { status: 201 });
}
