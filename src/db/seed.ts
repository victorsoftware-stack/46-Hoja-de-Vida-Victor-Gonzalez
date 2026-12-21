import "dotenv/config";
import bcrypt from "bcryptjs";
import { count } from "drizzle-orm";
import { getDb, closeDb } from "./index";
import {
  profiles,
  experiences,
  educations,
  skills,
  projects,
  testimonials,
  adminUsers,
} from "./schema";

export async function seedDatabase(options?: { forceAdmin?: boolean }) {
  const db = getDb();

  const existingProfiles = await db.select({ value: count() }).from(profiles);
  if ((existingProfiles[0]?.value ?? 0) === 0) {
    await db.insert(profiles).values({
      fullName: "Víctor González",
      headlineEs: "Arquitecto de Software Senior · Full-Stack TypeScript & DevSecOps",
      headlineEn: "Senior Software Architect · Full-Stack TypeScript & DevSecOps",
      availabilityEs: "Disponible para roles Senior / Arquitectura y proyectos estratégicos",
      availabilityEn: "Available for Senior / Architect roles & strategic projects",
      isAvailable: true,
      location: "Bogotá, Colombia · Remoto Global (UTC-5)",
      email: "contacto@victorgonzalez.dev",
      githubUrl: "https://github.com/victorsoftware-stack",
      linkedinUrl: "https://www.linkedin.com/in/victor-gonzalez-dev",
      websiteUrl: "https://victor-gonzalez-cv.vercel.app",
      summaryEs:
        "Ingeniero y Arquitecto de Software con más de 8 años diseñando plataformas web resilientes, APIs de alto rendimiento y arquitecturas cloud-native con Next.js, TypeScript, PostgreSQL (Neon) y pipelines DevSecOps automatizados.",
      summaryEn:
        "Software Engineer and Architect with 8+ years designing resilient web platforms, high-throughput APIs, and cloud-native architectures using Next.js, TypeScript, PostgreSQL (Neon), and automated DevSecOps pipelines.",
      avatarUrl: "/avatar-victor.svg",
    });
  }

  const existingExp = await db.select({ value: count() }).from(experiences);
  if ((existingExp[0]?.value ?? 0) === 0) {
    await db.insert(experiences).values([
      {
        company: "CloudScale Latam",
        roleEs: "Arquitecto de Software Principal",
        roleEn: "Principal Software Architect",
        location: "Remoto · LATAM / US",
        startDate: "2023-03",
        endDate: null,
        isCurrent: true,
        descriptionEs:
          "Liderazgo técnico de plataformas SaaS B2B serverless desplegadas en Vercel y PostgreSQL Serverless (Neon), optimizando costos, latencia y postura de seguridad OWASP.",
        descriptionEn:
          "Technical leadership for serverless B2B SaaS platforms deployed on Vercel and Neon Serverless Postgres, optimizing cost, latency, and OWASP security posture.",
        highlightsEs: [
          "Reducción del 62% en latencia p95 mediante arquitectura Edge, caché granular y consultas indexadas en Neon.",
          "Implementación de CI/CD con pruebas E2E (Playwright), SAST (Semgrep) y escaneo OWASP ZAP en GitHub Actions.",
          "Mentoría a 14 ingenieros en TypeScript estricto, Drizzle ORM y patrones de diseño resilientes.",
        ],
        highlightsEn: [
          "Reduced p95 latency by 62% through Edge architecture, granular caching, and indexed Neon queries.",
          "Implemented CI/CD pipelines with Playwright E2E, Semgrep SAST, and OWASP ZAP scans in GitHub Actions.",
          "Mentored 14 engineers in strict TypeScript, Drizzle ORM, and resilient design patterns.",
        ],
        sortOrder: 1,
      },
      {
        company: "FinTech Nova",
        roleEs: "Ingeniero Full-Stack Senior",
        roleEn: "Senior Full-Stack Engineer",
        location: "Bogotá, Colombia (Híbrido)",
        startDate: "2020-06",
        endDate: "2023-02",
        isCurrent: false,
        descriptionEs:
          "Desarrollo de microservicios financieros, pasarelas de pago y portales de analítica en tiempo real con React, Next.js, Node.js y PostgreSQL.",
        descriptionEn:
          "Built financial microservices, payment gateways, and real-time analytics portals with React, Next.js, Node.js, and PostgreSQL.",
        highlightsEs: [
          "Diseño de API idempotente con tasa de disponibilidad del 99.98% procesando +150k transacciones mensuales.",
          "Endurecimiento de autenticación, control de acceso basado en roles (RBAC) y cumplimiento PCI/OWASP.",
        ],
        highlightsEn: [
          "Designed idempotent APIs achieving 99.98% uptime across 150k+ monthly transactions.",
          "Hardened authentication, RBAC access control, and PCI/OWASP security compliance.",
        ],
        sortOrder: 2,
      },
      {
        company: "Digital Craft Studio",
        roleEs: "Desarrollador Full-Stack",
        roleEn: "Full-Stack Developer",
        location: "Bogotá, Colombia",
        startDate: "2018-01",
        endDate: "2020-05",
        isCurrent: false,
        descriptionEs:
          "Construcción de aplicaciones web modernas, e-commerce y sistemas de gestión a medida con enfoque en accesibilidad WCAG AA y Core Web Vitals.",
        descriptionEn:
          "Built modern web applications, e-commerce platforms, and custom management systems focused on WCAG AA accessibility and Core Web Vitals.",
        highlightsEs: [
          "Mejora de Lighthouse Performance de 64 a 98+ en 12 proyectos de clientes internacionales.",
          "Automatización de despliegues y migraciones de bases de datos relacionales.",
        ],
        highlightsEn: [
          "Improved Lighthouse Performance scores from 64 to 98+ across 12 international client projects.",
          "Automated deployments and relational database migrations.",
        ],
        sortOrder: 3,
      },
    ]);
  }

  const existingEdu = await db.select({ value: count() }).from(educations);
  if ((existingEdu[0]?.value ?? 0) === 0) {
    await db.insert(educations).values([
      {
        institution: "Universidad Nacional / Ingeniería de Sistemas",
        degreeEs: "Especialización en Arquitectura de Software y Seguridad Cloud",
        degreeEn: "Specialization in Software Architecture & Cloud Security",
        type: "degree",
        startDate: "2019",
        endDate: "2020",
        credentialUrl: "https://github.com/victorsoftware-stack",
        descriptionEs:
          "Enfoque en sistemas distribuidos, modelado de amenazas OWASP, criptografía aplicada y bases de datos relacionales.",
        descriptionEn:
          "Focus on distributed systems, OWASP threat modeling, applied cryptography, and relational databases.",
        sortOrder: 1,
      },
      {
        institution: "Cloud Native & Security",
        degreeEs: "Certificación DevSecOps & Kubernetes Security (CKS / OWASP)",
        degreeEn: "DevSecOps & Cloud Security Certification",
        type: "certification",
        startDate: "2024",
        endDate: "2024",
        credentialUrl: "https://owasp.org",
        descriptionEs:
          "Automatización de seguridad en pipelines CI/CD, análisis SAST/DAST y endurecimiento de contenedores y serverless.",
        descriptionEn:
          "Security automation in CI/CD pipelines, SAST/DAST analysis, and serverless/container hardening.",
        sortOrder: 2,
      },
    ]);
  }

  const existingSkills = await db.select({ value: count() }).from(skills);
  if ((existingEdu[0]?.value ?? 0) === 0 || (existingSkills[0]?.value ?? 0) === 0) {
    if ((existingSkills[0]?.value ?? 0) === 0) {
      await db.insert(skills).values([
        { categoryEs: "Frontend & UI", categoryEn: "Frontend & UI", name: "Next.js 16 (App Router)", level: 98, sortOrder: 1 },
        { categoryEs: "Frontend & UI", categoryEn: "Frontend & UI", name: "TypeScript (Strict)", level: 97, sortOrder: 2 },
        { categoryEs: "Frontend & UI", categoryEn: "Frontend & UI", name: "React 19 & Tailwind CSS", level: 96, sortOrder: 3 },
        { categoryEs: "Frontend & UI", categoryEn: "Frontend & UI", name: "Accesibilidad WCAG AA", level: 92, sortOrder: 4 },
        { categoryEs: "Backend & Datos", categoryEn: "Backend & Data", name: "PostgreSQL / Neon Serverless", level: 96, sortOrder: 5 },
        { categoryEs: "Backend & Datos", categoryEn: "Backend & Data", name: "Drizzle ORM & SQL", level: 95, sortOrder: 6 },
        { categoryEs: "Backend & Datos", categoryEn: "Backend & Data", name: "Node.js / REST & Server Actions", level: 95, sortOrder: 7 },
        { categoryEs: "Backend & Datos", categoryEn: "Backend & Data", name: "Zod & Validación de Esquemas", level: 94, sortOrder: 8 },
        { categoryEs: "DevSecOps & Cloud", categoryEn: "DevSecOps & Cloud", name: "Vercel & Edge Architecture", level: 96, sortOrder: 9 },
        { categoryEs: "DevSecOps & Cloud", categoryEn: "DevSecOps & Cloud", name: "GitHub Actions CI/CD", level: 94, sortOrder: 10 },
        { categoryEs: "DevSecOps & Cloud", categoryEn: "DevSecOps & Cloud", name: "OWASP Top 10 / Semgrep / ZAP", level: 92, sortOrder: 11 },
        { categoryEs: "DevSecOps & Cloud", categoryEn: "DevSecOps & Cloud", name: "Playwright & Vitest", level: 93, sortOrder: 12 },
      ]);
    }
  }

  const existingProjects = await db.select({ value: count() }).from(projects);
  if ((existingProjects[0]?.value ?? 0) === 0) {
    await db.insert(projects).values([
      {
        slug: "neon-pulse-observability",
        titleEs: "NeonPulse · Plataforma de Telemetría Serverless",
        titleEn: "NeonPulse · Serverless Telemetry Platform",
        summaryEs:
          "Dashboard en tiempo real para monitoreo de latencia, consultas PostgreSQL en Neon y alertas de disponibilidad con arquitectura zero-cost.",
        summaryEn:
          "Real-time dashboard for monitoring latency, Neon PostgreSQL queries, and availability alerts with a zero-cost architecture.",
        problemEs:
          "Equipos pequeños necesitaban observabilidad de sus funciones serverless sin pagar licencias enterprise costosas ni exponer PII.",
        problemEn:
          "Small teams needed serverless observability without expensive enterprise licenses or exposing user PII.",
        solutionEs:
          "Ingesta ligera vía Edge Endpoints, agregación en Neon con Drizzle ORM y visualización interactiva con caché SWR.",
        solutionEn:
          "Lightweight Edge ingestion, aggregation in Neon with Drizzle ORM, and interactive charts with SWR caching.",
        roleEs: "Arquitecto Principal & Full-Stack",
        roleEn: "Lead Architect & Full-Stack",
        impactEs: "-62% latencia p95 · 99.99% uptime · $0 costo de infraestructura",
        impactEn: "-62% p95 latency · 99.99% uptime · $0 infrastructure cost",
        category: "Cloud & Data",
        tags: ["Next.js", "TypeScript", "Neon", "Drizzle ORM", "Tailwind CSS"],
        liveUrl: "https://victor-gonzalez-cv.vercel.app",
        repoUrl: "https://github.com/victorsoftware-stack",
        imageUrl: "/projects/neonpulse.svg",
        featured: true,
        sortOrder: 1,
      },
      {
        slug: "secgate-owasp-auditor",
        titleEs: "SecGate · Guardián CI/CD OWASP Top 10",
        titleEn: "SecGate · OWASP Top 10 CI/CD Gatekeeper",
        summaryEs:
          "Suite automatizada de validación de cabeceras HTTP, detección de secretos, SAST y pruebas de control de acceso para aplicaciones Next.js.",
        summaryEn:
          "Automated suite for HTTP security headers, secret detection, SAST, and access-control testing for Next.js applications.",
        problemEs:
          "Los despliegues rápidos frecuentemente omitían cabeceras CSP estrictas o regresiones de RBAC en rutas API.",
        problemEn:
          "Fast deployments frequently missed strict CSP headers or introduced RBAC regressions on API routes.",
        solutionEs:
          "Integración unificada de Vitest, Playwright, Semgrep y OWASP ZAP Baseline en GitHub Actions bloqueando merges inseguros.",
        solutionEn:
          "Unified integration of Vitest, Playwright, Semgrep, and OWASP ZAP Baseline in GitHub Actions blocking insecure merges.",
        roleEs: "Ingeniero DevSecOps",
        roleEn: "DevSecOps Engineer",
        impactEs: "0 vulnerabilidades críticas en producción · 100% cobertura en rutas privadas",
        impactEn: "0 critical production vulnerabilities · 100% private route coverage",
        category: "DevSecOps",
        tags: ["OWASP", "Playwright", "GitHub Actions", "TypeScript", "Security"],
        liveUrl: "https://github.com/victorsoftware-stack",
        repoUrl: "https://github.com/victorsoftware-stack",
        imageUrl: "/projects/secgate.svg",
        featured: true,
        sortOrder: 2,
      },
      {
        slug: "ats-cv-engine",
        titleEs: "ATS CV Engine · Generador Bilingüe Dinámico",
        titleEn: "ATS CV Engine · Dynamic Bilingual Generator",
        summaryEs:
          "Motor open-source que compila datos estructurados de PostgreSQL en PDFs optimizados para filtros ATS en español e inglés.",
        summaryEn:
          "Open-source engine compiling structured PostgreSQL data into ATS-friendly PDFs in Spanish and English.",
        problemEs:
          "Los CVs diseñados en herramientas gráficas suelen fallar en lectores automáticos ATS y quedan desactualizados respecto al portafolio.",
        problemEn:
          "Graphic-tool resumes often fail automated ATS parsers and drift out of sync with live portfolios.",
        solutionEs:
          "Única fuente de verdad en Neon PostgreSQL con generación PDF determinista vía pdf-lib y vista de impresión CSS.",
        solutionEn:
          "Single source of truth in Neon PostgreSQL with deterministic PDF generation via pdf-lib and CSS print view.",
        roleEs: "Creador & Mantenedor",
        roleEn: "Creator & Maintainer",
        impactEs: "100% texto seleccionable ATS · Generación en <120ms",
        impactEn: "100% ATS-selectable text · Generated in <120ms",
        category: "Full-Stack",
        tags: ["Next.js", "pdf-lib", "PostgreSQL", "i18n", "Zod"],
        liveUrl: "https://victor-gonzalez-cv.vercel.app",
        repoUrl: "https://github.com/victorsoftware-stack",
        imageUrl: "/projects/atscv.svg",
        featured: true,
        sortOrder: 3,
      },
    ]);
  }

  const existingTestimonials = await db.select({ value: count() }).from(testimonials);
  if ((existingTestimonials[0]?.value ?? 0) === 0) {
    await db.insert(testimonials).values([
      {
        authorName: "Camila Restrepo",
        authorRoleEs: "VP de Ingeniería",
        authorRoleEn: "VP of Engineering",
        company: "CloudScale Latam",
        quoteEs:
          "Víctor combina visión de arquitectura con ejecución impecable. Transformó nuestra plataforma serverless reduciendo latencias a la mitad sin sacrificar seguridad.",
        quoteEn:
          "Víctor combines architectural vision with flawless execution. He transformed our serverless platform, cutting latency in half without compromising security.",
        sortOrder: 1,
      },
      {
        authorName: "David Morales",
        authorRoleEs: "Director de Producto",
        authorRoleEn: "Head of Product",
        company: "FinTech Nova",
        quoteEs:
          "Su rigor en pruebas automatizadas y su capacidad para traducir requisitos de negocio complejos en software limpio marcaron la diferencia en cada lanzamiento.",
        quoteEn:
          "His rigor in automated testing and ability to translate complex business requirements into clean software made the difference in every release.",
        sortOrder: 2,
      },
    ]);
  }

  const existingAdmins = await db.select({ value: count() }).from(adminUsers);
  if ((existingAdmins[0]?.value ?? 0) === 0 || options?.forceAdmin) {
    const adminEmail = (process.env.ADMIN_EMAIL || "admin@victorgonzalez.dev").toLowerCase().trim();
    const adminPassword = process.env.ADMIN_PASSWORD || "ChangeMeStrongPassword!2026";
    const passwordHash = await bcrypt.hash(adminPassword, 12);

    if ((existingAdmins[0]?.value ?? 0) === 0) {
      await db.insert(adminUsers).values({
        email: adminEmail,
        passwordHash,
        name: "Víctor González",
      });
    }
  }
}

if (require.main === module) {
  seedDatabase()
    .then(async () => {
      console.log("Seed completed successfully.");
      await closeDb();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error("Seed failed:", err);
      await closeDb();
      process.exit(1);
    });
}
