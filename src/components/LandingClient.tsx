"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Briefcase,
  CheckCircle2,
  Code2,
  Download,
  ExternalLink,
  FolderGit2,
  Globe,
  GraduationCap,
  Lock,
  Mail,
  MapPin,
  Menu,
  Moon,
  Printer,
  Send,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import type { PublicCvData } from "@/lib/cv-service";
import { getDictionary, type Locale } from "@/lib/i18n";
import { useTheme } from "./ThemeProvider";

interface LandingClientProps {
  initialData: PublicCvData;
  initialLocale?: Locale;
}

export function LandingClient({
  initialData,
  initialLocale = "es",
}: LandingClientProps) {
  const { theme, toggleTheme } = useTheme();
  const [locale, setLocale] = useState<Locale>(initialLocale);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedTag, setSelectedTag] = useState<string>("ALL");

  // Contact form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [opportunityType, setOpportunityType] = useState<
    "fulltime" | "freelance" | "consulting" | "other"
  >("fulltime");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // Honeypot
  const [submitting, setSubmitting] = useState(false);
  const [contactStatus, setContactStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const t = getDictionary(locale);
  const { profile, experiences, educations, skills, projects, testimonials } =
    initialData;

  useEffect(() => {
    const storedLocale = window.localStorage.getItem("vg_locale") as Locale | null;
    if (storedLocale === "es" || storedLocale === "en") {
      queueMicrotask(() => setLocale(storedLocale));
    }
    // Anonymous page view event (zero PII)
    fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventType: "page_view",
        locale: storedLocale ?? initialLocale,
      }),
    }).catch(() => {});
  }, [initialLocale]);

  const toggleLocale = () => {
    const next: Locale = locale === "es" ? "en" : "es";
    setLocale(next);
    window.localStorage.setItem("vg_locale", next);
  };

  const allTags = useMemo(() => {
    const set = new Set<string>();
    projects.forEach((p) => p.tags.forEach((tag) => set.add(tag)));
    return Array.from(set);
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (selectedTag === "ALL") return projects;
    return projects.filter((p) => p.tags.includes(selectedTag));
  }, [projects, selectedTag]);

  const groupedSkills = useMemo(() => {
    const map = new Map<string, typeof skills>();
    for (const s of skills) {
      const cat = locale === "es" ? s.categoryEs : s.categoryEn;
      const list = map.get(cat) ?? [];
      list.push(s);
      map.set(cat, list);
    }
    return Array.from(map.entries());
  }, [skills, locale]);

  async function handleContactSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setContactStatus(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          company,
          opportunityType,
          message,
          locale,
          website,
        }),
      });

      if (res.status === 429) {
        setContactStatus({ type: "error", text: t.contactForm.rateLimit });
        return;
      }

      if (!res.ok) {
        setContactStatus({ type: "error", text: t.contactForm.errorGeneric });
        return;
      }

      setContactStatus({ type: "success", text: t.contactForm.success });
      setName("");
      setEmail("");
      setCompany("");
      setMessage("");
    } catch {
      setContactStatus({ type: "error", text: t.contactForm.errorGeneric });
    } finally {
      setSubmitting(false);
    }
  }

  const navItems = [
    { href: "#about", label: t.nav.about },
    { href: "#experience", label: t.nav.experience },
    { href: "#skills", label: t.nav.skills },
    { href: "#projects", label: t.nav.projects },
    { href: "#education", label: t.nav.education },
    { href: "#contact", label: t.nav.contact },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Sticky Navbar */}
      <header className="no-print sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <a
            href="#top"
            className="font-semibold tracking-tight text-slate-900 dark:text-white flex items-center gap-2"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white text-sm font-bold shadow-sm">
              VG
            </span>
            <span className="hidden sm:inline">{profile.fullName}</span>
          </a>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleLocale}
              aria-label={t.lang.ariaLabel}
              data-testid="lang-toggle"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Globe className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>{t.lang.switchLabel}</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={t.theme.toggle}
              data-testid="theme-toggle"
              className="inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 p-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 text-slate-700" />
              )}
            </button>

            <Link
              href="/admin"
              className="hidden sm:inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>{t.nav.admin}</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Menu"
              className="md:hidden inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 p-2 text-slate-700 dark:text-slate-200"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-3 flex flex-col gap-2">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                {item.label}
              </a>
            ))}
            <Link
              href="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1.5 text-sm font-medium text-indigo-600 dark:text-indigo-400"
            >
              {t.nav.admin}
            </Link>
          </div>
        )}
      </header>

      <main id="top" className="flex-1">
        {/* Hero Section */}
        <section className="mx-auto max-w-6xl px-4 sm:px-6 pt-12 pb-16 sm:pt-20 sm:pb-20">
          <div className="rounded-3xl border border-slate-200/90 dark:border-slate-800/90 bg-white/85 dark:bg-slate-900/75 backdrop-blur-sm p-6 sm:p-10 shadow-sm">
            <div className="flex flex-col md:flex-row items-start md:items-center gap-8">
              <Image
                src={profile.avatarUrl || "/avatar-victor.svg"}
                alt={profile.fullName}
                width={112}
                height={112}
                unoptimized
                className="h-24 w-24 sm:h-28 sm:w-28 rounded-2xl border border-slate-200 dark:border-slate-700 object-cover shadow-md shrink-0"
              />
              <div className="flex-1 space-y-4">
                {profile.isAvailable && (
                  <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/80 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span>{locale === "es" ? profile.availabilityEs : profile.availabilityEn}</span>
                  </div>
                )}

                <div>
                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 dark:text-white">
                    {profile.fullName}
                  </h1>
                  <p className="mt-2 text-lg sm:text-xl font-medium text-indigo-600 dark:text-indigo-400">
                    {locale === "es" ? profile.headlineEs : profile.headlineEn}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-600 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-slate-400" />
                    {profile.location}
                  </span>
                  <a
                    href={`mailto:${profile.email}`}
                    className="inline-flex items-center gap-1.5 hover:text-indigo-600 dark:hover:text-indigo-400"
                  >
                    <Mail className="h-4 w-4 text-slate-400" />
                    {profile.email}
                  </a>
                </div>

                <p className="text-base leading-relaxed text-slate-700 dark:text-slate-300 max-w-3xl">
                  {locale === "es" ? profile.summaryEs : profile.summaryEn}
                </p>

                <div className="no-print flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href={`/api/cv/pdf?locale=${locale}`}
                    data-testid="download-cv-btn"
                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 text-sm font-semibold shadow-sm transition-colors"
                  >
                    <Download className="h-4 w-4" />
                    <span>{t.hero.downloadCv}</span>
                    <span className="rounded bg-indigo-500/70 px-1.5 py-0.5 text-[10px] uppercase tracking-wider">
                      {t.hero.atsBadge}
                    </span>
                  </a>

                  <a
                    href="#contact"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 px-5 py-2.5 text-sm font-semibold text-slate-800 dark:text-slate-100 transition-colors"
                  >
                    <Send className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    <span>{t.hero.contactMe}</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <Printer className="h-4 w-4" />
                    <span>{t.hero.printCv}</span>
                  </button>

                  <div className="flex items-center gap-2 ml-auto">
                    <a
                      href={profile.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="GitHub"
                      className="rounded-lg border border-slate-200 dark:border-slate-800 p-2.5 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                    >
                      <Code2 className="h-4 w-4" />
                    </a>
                    <a
                      href={profile.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="LinkedIn"
                      className="rounded-lg border border-slate-200 dark:border-slate-800 p-2.5 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                    >
                      <Briefcase className="h-4 w-4" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* About / Value Proposition */}
        <section id="about" className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
          <div className="mb-6">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              {t.sections.aboutTitle}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              {t.sections.aboutSubtitle}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                {locale === "es" ? "Arquitectura & Escala" : "Architecture & Scale"}
              </p>
              <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
                {locale === "es"
                  ? "Diseño de sistemas serverless con Next.js, Edge Caching y PostgreSQL en Neon con latencias mínimas."
                  : "Serverless systems design with Next.js, Edge Caching, and Neon PostgreSQL for ultra-low latency."}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                {locale === "es" ? "Seguridad OWASP & QA" : "OWASP Security & QA"}
              </p>
              <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
                {locale === "es"
                  ? "Validación estricta con Zod, RBAC real, cabeceras CSP endurecidas y pruebas automatizadas E2E/SAST."
                  : "Strict Zod validation, server-side RBAC, hardened CSP headers, and automated E2E/SAST pipelines."}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                {locale === "es" ? "Liderazgo & Producto" : "Leadership & Product"}
              </p>
              <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
                {locale === "es"
                  ? "Comunicación directa con negocio, mentoría técnica y entregas continuas orientadas a métricas."
                  : "Direct business alignment, technical mentorship, and metrics-driven continuous delivery."}
              </p>
            </div>
          </div>
        </section>

        {/* Experience Timeline */}
        <section id="experience" className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
          <div className="mb-8">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              {t.sections.experienceTitle}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              {t.sections.experienceSubtitle}
            </p>
          </div>

          <div className="relative border-l-2 border-slate-200 dark:border-slate-800 pl-6 space-y-8 ml-2">
            {experiences.map((exp) => (
              <article
                key={exp.id}
                className="relative rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/75 p-6 shadow-xs"
              >
                <span className="absolute -left-[33px] top-6 h-4 w-4 rounded-full border-2 border-indigo-600 bg-white dark:bg-slate-950" />
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      {locale === "es" ? exp.roleEs : exp.roleEn}
                    </h3>
                    <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                      {exp.company} · <span className="font-normal text-slate-500 dark:text-slate-400">{exp.location}</span>
                    </p>
                  </div>
                  <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-1 text-xs font-mono font-medium text-slate-700 dark:text-slate-300">
                    {exp.startDate} — {exp.isCurrent ? t.sections.present : exp.endDate}
                  </span>
                </div>

                <p className="mt-3 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {locale === "es" ? exp.descriptionEs : exp.descriptionEn}
                </p>

                <ul className="mt-3 space-y-1.5">
                  {(locale === "es" ? exp.highlightsEs : exp.highlightsEn).map((h, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300"
                    >
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        {/* Skills */}
        <section id="skills" className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
          <div className="mb-8">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
              <Code2 className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              {t.sections.skillsTitle}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              {t.sections.skillsSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {groupedSkills.map(([category, items]) => (
              <div
                key={category}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/75 p-6"
              >
                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">
                  {category}
                </h3>
                <div className="space-y-3">
                  {items.map((skill) => (
                    <div key={skill.id}>
                      <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        <span>{skill.name}</span>
                        <span className="font-mono text-slate-500">{skill.level}%</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-emerald-500"
                          style={{ width: `${skill.level}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Projects Portfolio */}
        <section id="projects" className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
                <FolderGit2 className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                {t.sections.projectsTitle}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                {t.sections.projectsSubtitle}
              </p>
            </div>

            <div className="no-print flex flex-wrap gap-2" role="group" aria-label="Project filters">
              <button
                type="button"
                onClick={() => setSelectedTag("ALL")}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  selectedTag === "ALL"
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                {t.sections.allFilter}
              </button>
              {allTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag(tag)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    selectedTag === tag
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project) => (
              <article
                key={project.id}
                data-testid={`project-card-${project.slug}`}
                className="flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/75 overflow-hidden shadow-xs hover:border-indigo-400/60 transition-colors"
              >
                <Image
                  src={project.imageUrl || "/projects/neonpulse.svg"}
                  alt={locale === "es" ? project.titleEs : project.titleEn}
                  width={640}
                  height={360}
                  unoptimized
                  className="h-44 w-full object-cover border-b border-slate-100 dark:border-slate-800"
                />
                <div className="p-5 flex-1 flex flex-col">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    {project.category}
                  </span>
                  <h3 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                    {locale === "es" ? project.titleEs : project.titleEn}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 flex-1">
                    {locale === "es" ? project.summaryEs : project.summaryEn}
                  </p>
                  <p className="mt-3 text-xs font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 rounded-lg px-2.5 py-1.5">
                    {locale === "es" ? project.impactEs : project.impactEn}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[11px] font-mono text-slate-700 dark:text-slate-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="no-print mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs font-semibold">
                    <Link
                      href={`/projects/${project.slug}?lang=${locale}`}
                      className="text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
                    >
                      <span>{t.sections.viewCaseStudy}</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>

                    <div className="flex items-center gap-3">
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-slate-600 dark:text-slate-300 hover:text-indigo-600"
                        >
                          {t.sections.liveDemo}
                        </a>
                      )}
                      {project.repoUrl && (
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-slate-600 dark:text-slate-300 hover:text-indigo-600"
                        >
                          GitHub
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Education & Certifications */}
        <section id="education" className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
          <div className="mb-8">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              {t.sections.educationTitle}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              {t.sections.educationSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {educations.map((edu) => (
              <div
                key={edu.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/75 p-6"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-indigo-700 dark:text-indigo-300">
                    {edu.type}
                  </span>
                  <span className="text-xs font-mono text-slate-500">
                    {edu.startDate} — {edu.endDate ?? t.sections.present}
                  </span>
                </div>
                <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                  {locale === "es" ? edu.degreeEs : edu.degreeEn}
                </h3>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                  {edu.institution}
                </p>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  {locale === "es" ? edu.descriptionEs : edu.descriptionEn}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Testimonials */}
        {testimonials.length > 0 && (
          <section id="testimonials" className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
            <div className="mb-8">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                {t.sections.testimonialsTitle}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                {t.sections.testimonialsSubtitle}
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {testimonials.map((item) => (
                <blockquote
                  key={item.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/75 p-6"
                >
                  <p className="text-sm italic text-slate-700 dark:text-slate-300 leading-relaxed">
                    &ldquo;{locale === "es" ? item.quoteEs : item.quoteEn}&rdquo;
                  </p>
                  <footer className="mt-4 text-xs">
                    <span className="font-bold text-slate-900 dark:text-white">
                      {item.authorName}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {" "}
                      — {locale === "es" ? item.authorRoleEs : item.authorRoleEn}, {item.company}
                    </span>
                  </footer>
                </blockquote>
              ))}
            </div>
          </section>
        )}

        {/* Contact Form */}
        <section id="contact" className="no-print mx-auto max-w-6xl px-4 sm:px-6 py-12">
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/80 p-6 sm:p-10 shadow-sm">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                {t.sections.contactTitle}
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                {t.sections.contactSubtitle}
              </p>
            </div>

            <form onSubmit={handleContactSubmit} className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Honeypot field hidden from real users */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="website">Website</label>
                <input
                  id="website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  {t.contactForm.name} *
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={120}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.contactForm.namePlaceholder}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  {t.contactForm.email} *
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  maxLength={160}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.contactForm.emailPlaceholder}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-company"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  {t.contactForm.company}
                </label>
                <input
                  id="contact-company"
                  name="company"
                  type="text"
                  maxLength={120}
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder={t.contactForm.companyPlaceholder}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-type"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  {t.contactForm.opportunityType} *
                </label>
                <select
                  id="contact-type"
                  name="opportunityType"
                  value={opportunityType}
                  onChange={(e) =>
                    setOpportunityType(
                      e.target.value as "fulltime" | "freelance" | "consulting" | "other"
                    )
                  }
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="fulltime">{t.contactForm.opportunities.fulltime}</option>
                  <option value="freelance">{t.contactForm.opportunities.freelance}</option>
                  <option value="consulting">{t.contactForm.opportunities.consulting}</option>
                  <option value="other">{t.contactForm.opportunities.other}</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  {t.contactForm.message} *
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  required
                  minLength={10}
                  maxLength={2500}
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t.contactForm.messagePlaceholder}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {contactStatus && (
                <div
                  role="status"
                  data-testid="contact-feedback"
                  className={`sm:col-span-2 rounded-xl px-4 py-3 text-sm font-medium ${
                    contactStatus.type === "success"
                      ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                      : "bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800"
                  }`}
                >
                  {contactStatus.text}
                </div>
              )}

              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={submitting}
                  data-testid="contact-submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white px-6 py-3 text-sm font-semibold shadow-sm transition-colors cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                  <span>{submitting ? t.contactForm.sending : t.contactForm.submit}</span>
                </button>
              </div>
            </form>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="no-print border-t border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-950/70">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p>
            © {new Date().getFullYear()} {profile.fullName}. {t.footer.rights}
          </p>
          <p>{t.footer.builtWith}</p>
          <p>{t.footer.privacyNote}</p>
        </div>
      </footer>
    </div>
  );
}
