import { describe, expect, it, beforeEach } from "vitest";
import {
  checkRateLimit,
  contactSchema,
  isSafeUrl,
  projectInputSchema,
  resetRateLimitStore,
  sanitizeText,
} from "@/lib/security";
import { createSessionToken, verifySessionToken } from "@/lib/auth";
import { generateAtsCvPdf } from "@/lib/pdf-generator";
import type { PublicCvData } from "@/lib/cv-service";

describe("OWASP Security & Input Validation", () => {
  beforeEach(() => {
    resetRateLimitStore();
  });

  it("strips HTML tags and control characters from untrusted text (XSS prevention)", () => {
    const dirty = '<script>alert("xss")</script>Hola <b>Víctor</b>\u0007';
    expect(sanitizeText(dirty)).toBe('alert("xss")Hola Víctor');
  });

  it("validates URLs strictly allowing https:// and blocking javascript:/data:", () => {
    expect(isSafeUrl("https://github.com/victorsoftware-stack")).toBe(true);
    expect(isSafeUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeUrl("data:text/html,<script>alert(1)</script>")).toBe(false);
    expect(isSafeUrl("http://insecure.example.com")).toBe(false);
    expect(isSafeUrl("/projects/neonpulse.svg", true)).toBe(true);
    expect(isSafeUrl("//evil.com", true)).toBe(false);
  });

  it("enforces sliding-window rate limiting", () => {
    const key = "test:ip";
    expect(checkRateLimit(key, 2, 10_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 10_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 10_000).allowed).toBe(false);
  });

  it("rejects invalid contact payloads and sanitizes valid ones", () => {
    const bad = contactSchema.safeParse({
      name: "A",
      email: "not-an-email",
      opportunityType: "fulltime",
      message: "short",
    });
    expect(bad.success).toBe(false);

    const good = contactSchema.safeParse({
      name: "<b>Laura</b>",
      email: "LAURA@COMPANY.COM",
      company: "TechCorp",
      opportunityType: "freelance",
      message: "Hola Víctor, queremos conversar sobre arquitectura serverless.",
      locale: "es",
      website: "",
    });
    expect(good.success).toBe(true);
    if (good.success) {
      expect(good.data.name).toBe("Laura");
      expect(good.data.email).toBe("laura@company.com");
    }
  });

  it("rejects javascript: URLs in projectInputSchema", () => {
    const res = projectInputSchema.safeParse({
      slug: "my-project",
      titleEs: "Proyecto",
      titleEn: "Project",
      summaryEs: "Resumen suficientemente largo",
      summaryEn: "Summary long enough",
      problemEs: "Problema suficientemente largo",
      problemEn: "Problem long enough",
      solutionEs: "Solución suficientemente larga",
      solutionEn: "Solution long enough",
      roleEs: "Arquitecto",
      roleEn: "Architect",
      impactEs: "Alto impacto",
      impactEn: "High impact",
      category: "Cloud",
      tags: ["Next.js"],
      liveUrl: "javascript:alert(1)",
    });
    expect(res.success).toBe(false);
  });

  it("signs and verifies admin JWT session tokens and rejects tampered tokens", async () => {
    const token = await createSessionToken({
      email: "admin@victorgonzalez.dev",
      name: "Víctor González",
    });
    const verified = await verifySessionToken(token);
    expect(verified).toEqual({
      email: "admin@victorgonzalez.dev",
      name: "Víctor González",
    });

    const tampered = `${token.slice(0, -4)}xxxx`;
    expect(await verifySessionToken(tampered)).toBeNull();
  });

  it("generates valid ATS PDF bytes in ES and EN", async () => {
    const sampleData: PublicCvData = {
      profile: {
        id: 1,
        fullName: "Víctor González",
        headlineEs: "Arquitecto de Software · Full-Stack",
        headlineEn: "Software Architect · Full-Stack",
        availabilityEs: "Disponible",
        availabilityEn: "Available",
        isAvailable: true,
        location: "Bogotá, Colombia",
        email: "contacto@victorgonzalez.dev",
        githubUrl: "https://github.com/victorsoftware-stack",
        linkedinUrl: "https://www.linkedin.com/in/victor-gonzalez-dev",
        websiteUrl: "https://victor-gonzalez-cv.vercel.app",
        summaryEs: "Resumen profesional en español.",
        summaryEn: "Professional summary in English.",
        avatarUrl: "/avatar-victor.svg",
        updatedAt: new Date(),
      },
      experiences: [],
      educations: [],
      skills: [],
      projects: [],
      testimonials: [],
    };

    const pdfEs = await generateAtsCvPdf(sampleData, "es");
    const pdfEn = await generateAtsCvPdf(sampleData, "en");
    expect(Buffer.from(pdfEs.slice(0, 5)).toString("ascii")).toBe("%PDF-");
    expect(Buffer.from(pdfEn.slice(0, 5)).toString("ascii")).toBe("%PDF-");
  });
});
