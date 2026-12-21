# Hoja de Vida Interactiva & Portafolio · Víctor González

Aplicación web full-stack de **Hoja de Vida Interactiva (CV)** y **Portafolio Profesional** construida con **Next.js 16 (App Router)**, **TypeScript estricto**, **Tailwind CSS**, **Drizzle ORM**, **Neon PostgreSQL Serverless** y desplegada en **Vercel** (100% Free Tier / Open Source).

## Características Principales

- **Diseño UI/UX Profesional y Escaneable:** Navegación fija, Hero con estado de disponibilidad, línea de tiempo de experiencia, stack técnico por categorías, portafolio con filtros por tecnología, casos de estudio dedicados (`/projects/[slug]`) y recomendaciones.
- **Modo Claro / Oscuro (Light & Dark Mode):** Detección automática del sistema operativo (`prefers-color-scheme`) e interruptor persistente.
- **Bilingüe Completo (ES / EN):** Cambio instantáneo de toda la interfaz y contenido profesional entre Español e Inglés.
- **Generador de CV PDF compatible con ATS:** Descarga dinámica (`/api/cv/pdf?locale=es|en`) generada con `pdf-lib` + vista optimizada para impresión (`@media print`).
- **Mini-CMS Privado (`/admin`):** Autenticación con `bcryptjs` + JWT `HttpOnly`/`SameSite=Lax`, bandeja de mensajes de reclutadores (`unread`/`read`/`archived`), analítica anónima sin cookies invasivas, edición de perfil y gestión de proyectos con bitácora de auditoría.
- **Seguridad OWASP Top 10:** Validación estricta con Zod, sanitización XSS, validación de URLs (`https://`), *honeypot* + *rate limiting*, protección RBAC en `src/proxy.ts` y rutas API, y cabeceras HTTP endurecidas (`CSP`, `X-Frame-Options`, `HSTS`, `X-Content-Type-Options`).

## Stack Tecnológico

- **Frontend:** Next.js 16, React 19, Tailwind CSS v4, Lucide Icons
- **Backend & DB:** Next.js Route Handlers, Drizzle ORM, Neon PostgreSQL (`@neondatabase/serverless` + `pg` fallback para tests)
- **PDF & Validación:** `pdf-lib`, `zod`, `bcryptjs`, `jose`
- **Pruebas & CI/CD:** Vitest (Unitarias/Seguridad + Integración PostgreSQL), Playwright (E2E), GitHub Actions (Semgrep + OWASP ZAP)

## Variables de Entorno

Copia `.env.example` a `.env.local` y configura tus valores:

```bash
cp .env.example .env.local
```

## Comandos Locales

```bash
npm install
npm run db:push      # Aplica el esquema a PostgreSQL / Neon
npm run db:seed      # Inserta datos iniciales bilingües y usuario admin
npm run dev          # Inicia servidor de desarrollo
npm run test:unit    # Pruebas unitarias y de seguridad OWASP
npm run test:e2e     # Pruebas funcionales E2E con Playwright
```
