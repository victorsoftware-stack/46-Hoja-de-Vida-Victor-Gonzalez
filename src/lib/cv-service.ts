import { asc } from "drizzle-orm";
import { getDb } from "@/db";
import {
  profiles,
  experiences,
  educations,
  skills,
  projects,
  testimonials,
  type Profile,
  type Experience,
  type Education,
  type Skill,
  type Project,
  type Testimonial,
} from "@/db/schema";
import { seedDatabase } from "@/db/seed";

export interface PublicCvData {
  profile: Profile;
  experiences: Experience[];
  educations: Education[];
  skills: Skill[];
  projects: Project[];
  testimonials: Testimonial[];
}

const FALLBACK_CV_DATA: PublicCvData = {
  profile: {
    id: 1,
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
    updatedAt: new Date(),
  },
  experiences: [],
  educations: [],
  skills: [],
  projects: [],
  testimonials: [],
};

export async function getPublicCvData(): Promise<PublicCvData> {
  if (!process.env.DATABASE_URL) {
    return FALLBACK_CV_DATA;
  }

  try {
    const db = getDb();
    let [profileRows, expRows, eduRows, skillRows, projectRows, testimonialRows] =
      await Promise.all([
        db.select().from(profiles).limit(1),
        db.select().from(experiences).orderBy(asc(experiences.sortOrder)),
        db.select().from(educations).orderBy(asc(educations.sortOrder)),
        db.select().from(skills).orderBy(asc(skills.sortOrder)),
        db.select().from(projects).orderBy(asc(projects.sortOrder)),
        db.select().from(testimonials).orderBy(asc(testimonials.sortOrder)),
      ]);

    if (profileRows.length === 0) {
      await seedDatabase();
      [profileRows, expRows, eduRows, skillRows, projectRows, testimonialRows] =
        await Promise.all([
          db.select().from(profiles).limit(1),
          db.select().from(experiences).orderBy(asc(experiences.sortOrder)),
          db.select().from(educations).orderBy(asc(educations.sortOrder)),
          db.select().from(skills).orderBy(asc(skills.sortOrder)),
          db.select().from(projects).orderBy(asc(projects.sortOrder)),
          db.select().from(testimonials).orderBy(asc(testimonials.sortOrder)),
        ]);
    }

    return {
      profile: profileRows[0] ?? FALLBACK_CV_DATA.profile,
      experiences: expRows,
      educations: eduRows,
      skills: skillRows,
      projects: projectRows,
      testimonials: testimonialRows,
    };
  } catch (err) {
    console.error("Error loading CV data from DB, using fallback:", err);
    return FALLBACK_CV_DATA;
  }
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  if (!process.env.DATABASE_URL) {
    return null;
  }
  const data = await getPublicCvData();
  return data.projects.find((p) => p.slug === slug) ?? null;
}
