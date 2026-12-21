import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { auditLogs, projects } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  }

  const db = getDb();
  const [deleted] = await db
    .delete(projects)
    .where(eq(projects.id, numericId))
    .returning();

  if (!deleted) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await db.insert(auditLogs).values({
    adminEmail: session.email,
    action: "DELETE_PROJECT",
    target: `projects:${deleted.id}`,
    details: `Deleted project ${deleted.slug}`,
  });

  return NextResponse.json({ ok: true });
}
