import { test, expect } from "@playwright/test";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@victorgonzalez.dev";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "ChangeMeStrongPassword!2026";

test.describe("CV Landing Page, Security & Admin CMS E2E", () => {
  test("renders landing page, toggles language ES/EN, toggles theme, and filters projects", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { name: "Víctor González" })).toBeVisible();
    await expect(page.getByTestId("download-cv-btn")).toBeVisible();

    // Language toggle ES -> EN
    await page.getByTestId("lang-toggle").click();
    await expect(page.getByText("Download CV (PDF)")).toBeVisible();

    // Theme toggle Light -> Dark
    await page.getByTestId("theme-toggle").click();
    await expect(page.locator("html")).toHaveClass(/dark/);

    // Filter projects by tag
    await page.getByRole("button", { name: "OWASP" }).click();
    await expect(page.getByTestId("project-card-secgate-owasp-auditor")).toBeVisible();
    await expect(page.getByTestId("project-card-neon-pulse-observability")).toHaveCount(0);

    // Reset filter and visit Case Study page
    await page.getByRole("button", { name: "All" }).click();
    await page.getByRole("link", { name: "View case study" }).first().click();
    await expect(page).toHaveURL(/\/projects\//);
  });

  test("delivers valid ATS PDF and enforces OWASP security headers & RBAC", async ({
    request,
  }) => {
    // Check security headers
    const homeRes = await request.get("/");
    expect(homeRes.status()).toBe(200);
    expect(homeRes.headers()["x-frame-options"]).toBe("DENY");
    expect(homeRes.headers()["x-content-type-options"]).toBe("nosniff");
    expect(homeRes.headers()["content-security-policy"]).toContain("default-src 'self'");

    // Unauthenticated access to admin API must fail with 401
    const unauthRes = await request.get("/api/admin/overview");
    expect(unauthRes.status()).toBe(401);

    // PDF download returns valid PDF
    const pdfRes = await request.get("/api/cv/pdf?locale=es");
    expect(pdfRes.status()).toBe(200);
    expect(pdfRes.headers()["content-type"]).toContain("application/pdf");
    const buf = await pdfRes.body();
    expect(buf.subarray(0, 5).toString("ascii")).toBe("%PDF-");
  });

  test("submits contact form and verifies message inside authenticated Admin CMS", async ({
    page,
  }) => {
    const uniqueSender = `E2E Recruiter ${Date.now()}`;
    await page.goto("/");

    await page.fill("#contact-name", uniqueSender);
    await page.fill("#contact-email", "recruiter@e2e-test.com");
    await page.fill("#contact-company", "Global Tech");
    await page.fill(
      "#contact-message",
      "We would love to schedule an architecture interview with you."
    );
    await page.getByTestId("contact-submit").click();

    await expect(page.getByTestId("contact-feedback")).toBeVisible();

    // Sign into Admin CMS
    await page.goto("/admin");
    await page.fill("#admin-email", ADMIN_EMAIL);
    await page.fill("#admin-password", ADMIN_PASSWORD);
    await page.getByTestId("admin-login-submit").click();

    await expect(page.getByTestId("admin-messages-list")).toBeVisible({ timeout: 15000 });
    await expect(page.getByText(uniqueSender)).toBeVisible();
  });

  test("renders cleanly on mobile viewport (375x812)", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Víctor González" })).toBeVisible();
  });
});
