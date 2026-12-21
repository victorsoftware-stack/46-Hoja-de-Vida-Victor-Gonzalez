import { NextResponse } from "next/server";
import { asc, desc, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import {
  analyticsEvents,
  auditLogs,
  contactMessages,
  experiences,
  profiles,
  projects,
} from "@/db/schema";
import { getAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDb();
  const [
    profileRows,
    messageRows,
    projectRows,
    experienceRows,
    auditRows,
    pageViews,
    cvDownloads,
    unreadCount,
  ] = await Promise.all([
    db.select().from(profiles).limit(1),
    db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt)).limit(50),
    db.select().from(projects).orderBy(asc(projects.sortOrder)),
    db.select().from(experiences).orderBy(asc(experiences.sortOrder)),
    db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(25),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(analyticsEvents)
      .where(eq(analyticsEvents.eventType, "page_view")),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(analyticsEvents)
      .where(eq(analyticsEvents.eventType, "cv_download")),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(contactMessages)
      .where(eq(contactMessages.status, "unread")),
  ]);

  return NextResponse.json({
    admin: session,
    profile: profileRows[0] ?? null,
    messages: messageRows,
    projects: projectRows,
    experiences: experienceRows,
    auditLogs: auditRows,
    stats: {
      pageViews: pageViews[0]?.count ?? 0,
      cvDownloads: cvDownloads[0]?.count ?? 0,
      unreadMessages: unreadCount[0]?.count ?? 0,
      totalMessages: messageRows.length,
    },
  });
}
