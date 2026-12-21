"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Archive,
  Check,
  Download,
  Eye,
  FolderPlus,
  LogOut,
  Mail,
  Plus,
  ShieldCheck,
  Trash2,
  UserCog,
} from "lucide-react";
import type {
  AuditLog,
  ContactMessage,
  Experience,
  Profile,
  Project,
} from "@/db/schema";

interface OverviewData {
  profile: Profile | null;
  messages: ContactMessage[];
  projects: Project[];
  experiences: Experience[];
  auditLogs: AuditLog[];
  stats: {
    pageViews: number;
    cvDownloads: number;
    unreadMessages: number;
    totalMessages: number;
  };
}

export function AdminDashboard({
  adminEmail,
  adminName,
}: {
  adminEmail: string;
  adminName: string;
}) {
  const router = useRouter();
  const [data, setData] = useState<OverviewData | null>(null);
  const [tab, setTab] = useState<"messages" | "profile" | "projects" | "audit">("messages");
  const [feedback, setFeedback] = useState<string | null>(null);

  // Profile form state
  const [profileForm, setProfileForm] = useState({
    fullName: "",
    headlineEs: "",
    headlineEn: "",
    availabilityEs: "",
    availabilityEn: "",
    isAvailable: true,
    location: "",
    email: "",
    githubUrl: "",
    linkedinUrl: "",
    websiteUrl: "",
    summaryEs: "",
    summaryEn: "",
  });

  // New project form state
  const [newProject, setNewProject] = useState({
    slug: "",
    titleEs: "",
    titleEn: "",
    summaryEs: "",
    summaryEn: "",
    problemEs: "",
    problemEn: "",
    solutionEs: "",
    solutionEn: "",
    roleEs: "Arquitecto de Software",
    roleEn: "Software Architect",
    impactEs: "",
    impactEn: "",
    category: "Full-Stack",
    tagsText: "Next.js, TypeScript, Neon",
    liveUrl: "",
    repoUrl: "",
    featured: true,
  });

  const loadOverview = useCallback(async () => {
    const res = await fetch("/api/admin/overview");
    if (res.status === 401) {
      router.refresh();
      return;
    }
    if (res.ok) {
      const json: OverviewData = await res.json();
      setData(json);
      if (json.profile) {
        setProfileForm({
          fullName: json.profile.fullName,
          headlineEs: json.profile.headlineEs,
          headlineEn: json.profile.headlineEn,
          availabilityEs: json.profile.availabilityEs,
          availabilityEn: json.profile.availabilityEn,
          isAvailable: json.profile.isAvailable,
          location: json.profile.location,
          email: json.profile.email,
          githubUrl: json.profile.githubUrl,
          linkedinUrl: json.profile.linkedinUrl,
          websiteUrl: json.profile.websiteUrl ?? "",
          summaryEs: json.profile.summaryEs,
          summaryEn: json.profile.summaryEn,
        });
      }
    }
  }, [router]);

  useEffect(() => {
    let active = true;
    (async () => {
      if (active) await loadOverview();
    })();
    return () => {
      active = false;
    };
  }, [loadOverview]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.refresh();
  }

  async function updateMessageStatus(id: number, status: "read" | "archived") {
    const res = await fetch(`/api/admin/messages/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setFeedback(`Mensaje #${id} marcado como ${status}.`);
      loadOverview();
    }
  }

  async function deleteMessage(id: number) {
    const res = await fetch(`/api/admin/messages/${id}`, { method: "DELETE" });
    if (res.ok) {
      setFeedback(`Mensaje #${id} eliminado.`);
      loadOverview();
    }
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profileForm),
    });
    if (res.ok) {
      setFeedback("Perfil actualizado correctamente.");
      loadOverview();
    } else {
      setFeedback("Error al actualizar el perfil. Verifica URLs (https://) y campos.");
    }
  }

  async function createProject(e: React.FormEvent) {
    e.preventDefault();
    const tags = newProject.tagsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const res = await fetch("/api/admin/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...newProject,
        tags,
      }),
    });

    if (res.ok) {
      setFeedback("Proyecto creado correctamente.");
      setNewProject({
        slug: "",
        titleEs: "",
        titleEn: "",
        summaryEs: "",
        summaryEn: "",
        problemEs: "",
        problemEn: "",
        solutionEs: "",
        solutionEn: "",
        roleEs: "Arquitecto de Software",
        roleEn: "Software Architect",
        impactEs: "",
        impactEn: "",
        category: "Full-Stack",
        tagsText: "Next.js, TypeScript, Neon",
        liveUrl: "",
        repoUrl: "",
        featured: true,
      });
      loadOverview();
    } else {
      setFeedback("Error al crear proyecto. Revisa el slug (minúsculas/guiones) y URLs.");
    }
  }

  async function deleteProject(id: number) {
    const res = await fetch(`/api/admin/projects/${id}`, { method: "DELETE" });
    if (res.ok) {
      setFeedback("Proyecto eliminado.");
      loadOverview();
    }
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">
        Cargando panel privado...
      </div>
    );
  }

  return (
    <div className="min-h-screen mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Panel Privado · {adminName}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">{adminEmail}</p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Ver CV Público
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 dark:bg-slate-800 text-white px-3.5 py-2 text-xs font-semibold hover:bg-slate-700 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Cerrar sesión
          </button>
        </div>
      </header>

      {/* Stats */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/75 p-4">
          <p className="text-xs text-slate-500 flex items-center gap-1.5">
            <Eye className="h-3.5 w-3.5 text-indigo-500" /> Visitas (Anónimas)
          </p>
          <p className="mt-2 text-2xl font-bold">{data.stats.pageViews}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/75 p-4">
          <p className="text-xs text-slate-500 flex items-center gap-1.5">
            <Download className="h-3.5 w-3.5 text-emerald-500" /> Descargas CV PDF
          </p>
          <p className="mt-2 text-2xl font-bold">{data.stats.cvDownloads}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/75 p-4">
          <p className="text-xs text-slate-500 flex items-center gap-1.5">
            <Mail className="h-3.5 w-3.5 text-amber-500" /> Sin leer
          </p>
          <p className="mt-2 text-2xl font-bold">{data.stats.unreadMessages}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/75 p-4">
          <p className="text-xs text-slate-500 flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-sky-500" /> Total Mensajes
          </p>
          <p className="mt-2 text-2xl font-bold">{data.stats.totalMessages}</p>
        </div>
      </section>

      {feedback && (
        <div className="rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/50 px-4 py-2.5 text-xs font-medium text-indigo-800 dark:text-indigo-200">
          {feedback}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        <button
          type="button"
          onClick={() => setTab("messages")}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer ${
            tab === "messages"
              ? "bg-indigo-600 text-white"
              : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
          }`}
        >
          <Mail className="h-3.5 w-3.5" /> Mensajes ({data.messages.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("profile")}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer ${
            tab === "profile"
              ? "bg-indigo-600 text-white"
              : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
          }`}
        >
          <UserCog className="h-3.5 w-3.5" /> Editar Perfil
        </button>
        <button
          type="button"
          onClick={() => setTab("projects")}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer ${
            tab === "projects"
              ? "bg-indigo-600 text-white"
              : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
          }`}
        >
          <FolderPlus className="h-3.5 w-3.5" /> Proyectos ({data.projects.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("audit")}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer ${
            tab === "audit"
              ? "bg-indigo-600 text-white"
              : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
          }`}
        >
          <ShieldCheck className="h-3.5 w-3.5" /> Auditoría
        </button>
      </div>

      {/* Tab Content */}
      {tab === "messages" && (
        <div className="space-y-4" data-testid="admin-messages-list">
          {data.messages.length === 0 ? (
            <p className="text-sm text-slate-500">No hay mensajes recibidos todavía.</p>
          ) : (
            data.messages.map((msg) => (
              <div
                key={msg.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/80 p-5 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-slate-900 dark:text-white">{msg.name}</span>{" "}
                    <span className="text-xs text-slate-500">({msg.email})</span>
                    {msg.company && (
                      <span className="ml-2 text-xs font-medium text-indigo-600 dark:text-indigo-400">
                        · {msg.company}
                      </span>
                    )}
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                      msg.status === "unread"
                        ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                        : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    {msg.status} · {msg.opportunityType}
                  </span>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line">
                  {msg.message}
                </p>
                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => updateMessageStatus(msg.id, "read")}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Check className="h-3.5 w-3.5 text-emerald-500" /> Leído
                  </button>
                  <button
                    type="button"
                    onClick={() => updateMessageStatus(msg.id, "archived")}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Archive className="h-3.5 w-3.5 text-slate-500" /> Archivar
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteMessage(msg.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 dark:border-red-900/60 px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 ml-auto cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Eliminar
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "profile" && (
        <form
          onSubmit={saveProfile}
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/80 p-6 grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          <input
            value={profileForm.fullName}
            onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
            placeholder="Nombre completo"
            className="rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
            required
          />
          <input
            value={profileForm.location}
            onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
            placeholder="Ubicación"
            className="rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
            required
          />
          <input
            value={profileForm.headlineEs}
            onChange={(e) => setProfileForm({ ...profileForm, headlineEs: e.target.value })}
            placeholder="Titular ES"
            className="rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
            required
          />
          <input
            value={profileForm.headlineEn}
            onChange={(e) => setProfileForm({ ...profileForm, headlineEn: e.target.value })}
            placeholder="Headline EN"
            className="rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
            required
          />
          <input
            value={profileForm.availabilityEs}
            onChange={(e) => setProfileForm({ ...profileForm, availabilityEs: e.target.value })}
            placeholder="Disponibilidad ES"
            className="rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
            required
          />
          <input
            value={profileForm.availabilityEn}
            onChange={(e) => setProfileForm({ ...profileForm, availabilityEn: e.target.value })}
            placeholder="Availability EN"
            className="rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
            required
          />
          <input
            value={profileForm.email}
            onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
            placeholder="Email público"
            type="email"
            className="rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
            required
          />
          <input
            value={profileForm.githubUrl}
            onChange={(e) => setProfileForm({ ...profileForm, githubUrl: e.target.value })}
            placeholder="GitHub URL (https://)"
            className="rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
            required
          />
          <input
            value={profileForm.linkedinUrl}
            onChange={(e) => setProfileForm({ ...profileForm, linkedinUrl: e.target.value })}
            placeholder="LinkedIn URL (https://)"
            className="rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
            required
          />
          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={profileForm.isAvailable}
              onChange={(e) => setProfileForm({ ...profileForm, isAvailable: e.target.checked })}
            />
            Mostrar badge de disponibilidad
          </label>
          <textarea
            value={profileForm.summaryEs}
            onChange={(e) => setProfileForm({ ...profileForm, summaryEs: e.target.value })}
            placeholder="Resumen ES"
            rows={3}
            className="sm:col-span-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
            required
          />
          <textarea
            value={profileForm.summaryEn}
            onChange={(e) => setProfileForm({ ...profileForm, summaryEn: e.target.value })}
            placeholder="Summary EN"
            rows={3}
            className="sm:col-span-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
            required
          />
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 text-sm font-semibold cursor-pointer"
            >
              Guardar perfil
            </button>
          </div>
        </form>
      )}

      {tab === "projects" && (
        <div className="space-y-6">
          <form
            onSubmit={createProject}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/80 p-6 grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            <h2 className="sm:col-span-2 text-base font-bold flex items-center gap-2">
              <Plus className="h-4 w-4 text-indigo-500" /> Nuevo proyecto
            </h2>
            <input
              value={newProject.slug}
              onChange={(e) => setNewProject({ ...newProject, slug: e.target.value })}
              placeholder="slug-del-proyecto"
              required
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
            />
            <input
              value={newProject.category}
              onChange={(e) => setNewProject({ ...newProject, category: e.target.value })}
              placeholder="Categoría (ej. Cloud & Data)"
              required
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
            />
            <input
              value={newProject.titleEs}
              onChange={(e) => setNewProject({ ...newProject, titleEs: e.target.value })}
              placeholder="Título ES"
              required
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
            />
            <input
              value={newProject.titleEn}
              onChange={(e) => setNewProject({ ...newProject, titleEn: e.target.value })}
              placeholder="Title EN"
              required
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
            />
            <input
              value={newProject.summaryEs}
              onChange={(e) => setNewProject({ ...newProject, summaryEs: e.target.value })}
              placeholder="Resumen corto ES"
              required
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
            />
            <input
              value={newProject.summaryEn}
              onChange={(e) => setNewProject({ ...newProject, summaryEn: e.target.value })}
              placeholder="Short summary EN"
              required
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
            />
            <input
              value={newProject.problemEs}
              onChange={(e) => setNewProject({ ...newProject, problemEs: e.target.value })}
              placeholder="Problema ES"
              required
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
            />
            <input
              value={newProject.problemEn}
              onChange={(e) => setNewProject({ ...newProject, problemEn: e.target.value })}
              placeholder="Problem EN"
              required
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
            />
            <input
              value={newProject.solutionEs}
              onChange={(e) => setNewProject({ ...newProject, solutionEs: e.target.value })}
              placeholder="Solución ES"
              required
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
            />
            <input
              value={newProject.solutionEn}
              onChange={(e) => setNewProject({ ...newProject, solutionEn: e.target.value })}
              placeholder="Solution EN"
              required
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
            />
            <input
              value={newProject.impactEs}
              onChange={(e) => setNewProject({ ...newProject, impactEs: e.target.value })}
              placeholder="Impacto ES"
              required
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
            />
            <input
              value={newProject.impactEn}
              onChange={(e) => setNewProject({ ...newProject, impactEn: e.target.value })}
              placeholder="Impact EN"
              required
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
            />
            <input
              value={newProject.tagsText}
              onChange={(e) => setNewProject({ ...newProject, tagsText: e.target.value })}
              placeholder="Tags separadas por coma"
              required
              className="sm:col-span-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
            />
            <div className="sm:col-span-2">
              <button
                type="submit"
                className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 text-sm font-semibold cursor-pointer"
              >
                Agregar proyecto
              </button>
            </div>
          </form>

          <div className="space-y-3">
            {data.projects.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/75 px-4 py-3"
              >
                <div>
                  <p className="font-semibold text-sm">{p.titleEs}</p>
                  <p className="text-xs text-slate-500">/{p.slug}</p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteProject(p.id)}
                  className="text-xs font-medium text-red-600 hover:underline cursor-pointer"
                >
                  Eliminar
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "audit" && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/80 divide-y divide-slate-100 dark:divide-slate-800">
          {data.auditLogs.map((log) => (
            <div key={log.id} className="px-4 py-3 text-xs flex flex-wrap justify-between gap-2">
              <div>
                <span className="font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                  {log.action}
                </span>{" "}
                <span className="text-slate-600 dark:text-slate-300">{log.target}</span>
                {log.details && <span className="text-slate-400"> — {log.details}</span>}
              </div>
              <span className="text-slate-400">
                {new Date(log.createdAt).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
