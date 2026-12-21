import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Code2, ExternalLink, Layers, Target, Wrench } from "lucide-react";
import { getProjectBySlug } from "@/lib/cv-service";
import { getDictionary, type Locale } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function ProjectCaseStudyPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lang?: string }>;
}) {
  const { slug } = await params;
  const { lang } = await searchParams;
  const locale: Locale = lang === "en" ? "en" : "es";
  const t = getDictionary(locale);

  const project = await getProjectBySlug(slug);
  if (!project) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-4xl px-4 sm:px-6 py-12 sm:py-16">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline mb-8"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>{t.projectDetail.back}</span>
      </Link>

      <article className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/80 overflow-hidden shadow-sm">
        <Image
          src={project.imageUrl || "/projects/neonpulse.svg"}
          alt={locale === "es" ? project.titleEs : project.titleEn}
          width={640}
          height={360}
          unoptimized
          className="h-64 sm:h-80 w-full object-cover border-b border-slate-200 dark:border-slate-800"
        />

        <div className="p-6 sm:p-10 space-y-8">
          <div>
            <span className="inline-block rounded-full bg-indigo-50 dark:bg-indigo-950/60 px-3 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
              {project.category}
            </span>
            <h1 className="mt-3 text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white">
              {locale === "es" ? project.titleEs : project.titleEn}
            </h1>
            <p className="mt-3 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {locale === "es" ? project.summaryEs : project.summaryEn}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {t.projectDetail.role}
              </p>
              <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                {locale === "es" ? project.roleEs : project.roleEn}
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/60 dark:bg-emerald-950/30 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                {t.projectDetail.impact}
              </p>
              <p className="mt-1 text-sm font-bold text-emerald-900 dark:text-emerald-200">
                {locale === "es" ? project.impactEs : project.impactEn}
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Target className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                {t.projectDetail.problem}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                {locale === "es" ? project.problemEs : project.problemEn}
              </p>
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Wrench className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                {t.projectDetail.solution}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                {locale === "es" ? project.solutionEs : project.solutionEn}
              </p>
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Layers className="h-5 w-5 text-sky-600 dark:text-sky-400" />
                {t.projectDetail.stack}
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-lg bg-slate-100 dark:bg-slate-800 px-3 py-1 text-xs font-mono font-medium text-slate-700 dark:text-slate-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-3">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 text-sm font-semibold transition-colors"
              >
                <ExternalLink className="h-4 w-4" />
                <span>{t.sections.liveDemo}</span>
              </a>
            )}
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 px-5 py-2.5 text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <Code2 className="h-4 w-4" />
                <span>{t.sections.sourceCode}</span>
              </a>
            )}
          </div>
        </div>
      </article>
    </main>
  );
}
