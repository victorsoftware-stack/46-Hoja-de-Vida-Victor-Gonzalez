import { describe, expect, it, afterAll } from "vitest";
import { eq } from "drizzle-orm";
import { getDb, closeDb } from "@/db";
import { contactMessages, analyticsEvents } from "@/db/schema";
import { seedDatabase } from "@/db/seed";
import { getPublicCvData } from "@/lib/cv-service";

const hasDb = Boolean(process.env.DATABASE_URL);

describe.skipIf(!hasDb)("PostgreSQL Integration Tests", () => {
  afterAll(async () => {
    await closeDb();
  });

  it("seeds database idempotently and returns public CV data without private tables", async () => {
    await seedDatabase();
    const cv = await getPublicCvData();

    expect(cv.profile.fullName).toBe("Víctor González");
    expect(cv.experiences.length).toBeGreaterThan(0);
    expect(cv.projects.length).toBeGreaterThan(0);
    expect(cv.skills.length).toBeGreaterThan(0);
    expect("contactMessages" in cv).toBe(false);
    expect("adminUsers" in cv).toBe(false);
  });

  it("persists, updates, and deletes a contact message in PostgreSQL", async () => {
    const db = getDb();
    const [inserted] = await db
      .insert(contactMessages)
      .values({
        name: "Integration Tester",
        email: "tester@example.com",
        company: "QA Corp",
        opportunityType: "fulltime",
        message: "Testing real PostgreSQL persistence.",
        locale: "en",
        status: "unread",
      })
      .returning();

    expect(inserted.id).toBeGreaterThan(0);

    await db
      .update(contactMessages)
      .set({ status: "read" })
      .where(eq(contactMessages.id, inserted.id));

    const [updated] = await db
      .select()
      .from(contactMessages)
      .where(eq(contactMessages.id, inserted.id));
    expect(updated.status).toBe("read");

    await db.delete(contactMessages).where(eq(contactMessages.id, inserted.id));
  });

  it("records anonymous analytics events without PII", async () => {
    const db = getDb();
    const [evt] = await db
      .insert(analyticsEvents)
      .values({
        eventType: "cv_download",
        locale: "es",
        meta: "integration-test",
      })
      .returning();

    expect(evt.eventType).toBe("cv_download");
    await db.delete(analyticsEvents).where(eq(analyticsEvents.id, evt.id));
  });
});
