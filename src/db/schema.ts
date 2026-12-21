import {
  pgTable,
  serial,
  text,
  boolean,
  integer,
  timestamp,
  jsonb,
  varchar,
} from "drizzle-orm/pg-core";

export const profiles = pgTable("profiles", {
  id: serial("id").primaryKey(),
  fullName: varchar("full_name", { length: 120 }).notNull(),
  headlineEs: varchar("headline_es", { length: 200 }).notNull(),
  headlineEn: varchar("headline_en", { length: 200 }).notNull(),
  availabilityEs: varchar("availability_es", { length: 120 }).notNull(),
  availabilityEn: varchar("availability_en", { length: 120 }).notNull(),
  isAvailable: boolean("is_available").default(true).notNull(),
  location: varchar("location", { length: 120 }).notNull(),
  email: varchar("email", { length: 160 }).notNull(),
  githubUrl: varchar("github_url", { length: 255 }).notNull(),
  linkedinUrl: varchar("linkedin_url", { length: 255 }).notNull(),
  websiteUrl: varchar("website_url", { length: 255 }),
  summaryEs: text("summary_es").notNull(),
  summaryEn: text("summary_en").notNull(),
  avatarUrl: varchar("avatar_url", { length: 255 }),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const experiences = pgTable("experiences", {
  id: serial("id").primaryKey(),
  company: varchar("company", { length: 120 }).notNull(),
  roleEs: varchar("role_es", { length: 160 }).notNull(),
  roleEn: varchar("role_en", { length: 160 }).notNull(),
  location: varchar("location", { length: 120 }).notNull(),
  startDate: varchar("start_date", { length: 30 }).notNull(),
  endDate: varchar("end_date", { length: 30 }),
  isCurrent: boolean("is_current").default(false).notNull(),
  descriptionEs: text("description_es").notNull(),
  descriptionEn: text("description_en").notNull(),
  highlightsEs: jsonb("highlights_es").$type<string[]>().default([]).notNull(),
  highlightsEn: jsonb("highlights_en").$type<string[]>().default([]).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const educations = pgTable("educations", {
  id: serial("id").primaryKey(),
  institution: varchar("institution", { length: 160 }).notNull(),
  degreeEs: varchar("degree_es", { length: 180 }).notNull(),
  degreeEn: varchar("degree_en", { length: 180 }).notNull(),
  type: varchar("type", { length: 30 }).default("degree").notNull(),
  startDate: varchar("start_date", { length: 30 }).notNull(),
  endDate: varchar("end_date", { length: 30 }),
  credentialUrl: varchar("credential_url", { length: 255 }),
  descriptionEs: text("description_es").notNull(),
  descriptionEn: text("description_en").notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
});

export const skills = pgTable("skills", {
  id: serial("id").primaryKey(),
  categoryEs: varchar("category_es", { length: 80 }).notNull(),
  categoryEn: varchar("category_en", { length: 80 }).notNull(),
  name: varchar("name", { length: 80 }).notNull(),
  level: integer("level").default(90).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
});

export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 120 }).notNull().unique(),
  titleEs: varchar("title_es", { length: 160 }).notNull(),
  titleEn: varchar("title_en", { length: 160 }).notNull(),
  summaryEs: text("summary_es").notNull(),
  summaryEn: text("summary_en").notNull(),
  problemEs: text("problem_es").notNull(),
  problemEn: text("problem_en").notNull(),
  solutionEs: text("solution_es").notNull(),
  solutionEn: text("solution_en").notNull(),
  roleEs: varchar("role_es", { length: 120 }).notNull(),
  roleEn: varchar("role_en", { length: 120 }).notNull(),
  impactEs: varchar("impact_es", { length: 220 }).notNull(),
  impactEn: varchar("impact_en", { length: 220 }).notNull(),
  category: varchar("category", { length: 60 }).notNull(),
  tags: jsonb("tags").$type<string[]>().default([]).notNull(),
  liveUrl: varchar("live_url", { length: 255 }),
  repoUrl: varchar("repo_url", { length: 255 }),
  imageUrl: varchar("image_url", { length: 255 }),
  featured: boolean("featured").default(false).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const testimonials = pgTable("testimonials", {
  id: serial("id").primaryKey(),
  authorName: varchar("author_name", { length: 120 }).notNull(),
  authorRoleEs: varchar("author_role_es", { length: 140 }).notNull(),
  authorRoleEn: varchar("author_role_en", { length: 140 }).notNull(),
  company: varchar("company", { length: 120 }).notNull(),
  quoteEs: text("quote_es").notNull(),
  quoteEn: text("quote_en").notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
});

export const contactMessages = pgTable("contact_messages", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  email: varchar("email", { length: 160 }).notNull(),
  company: varchar("company", { length: 120 }),
  opportunityType: varchar("opportunity_type", { length: 60 }).notNull(),
  message: text("message").notNull(),
  locale: varchar("locale", { length: 5 }).default("es").notNull(),
  status: varchar("status", { length: 20 }).default("unread").notNull(),
  ipHash: varchar("ip_hash", { length: 64 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const analyticsEvents = pgTable("analytics_events", {
  id: serial("id").primaryKey(),
  eventType: varchar("event_type", { length: 40 }).notNull(),
  locale: varchar("locale", { length: 5 }).default("es").notNull(),
  meta: varchar("meta", { length: 120 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const adminUsers = pgTable("admin_users", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 160 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name: varchar("name", { length: 120 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const auditLogs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  adminEmail: varchar("admin_email", { length: 160 }).notNull(),
  action: varchar("action", { length: 80 }).notNull(),
  target: varchar("target", { length: 120 }).notNull(),
  details: text("details"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type Profile = typeof profiles.$inferSelect;
export type Experience = typeof experiences.$inferSelect;
export type Education = typeof educations.$inferSelect;
export type Skill = typeof skills.$inferSelect;
export type Project = typeof projects.$inferSelect;
export type Testimonial = typeof testimonials.$inferSelect;
export type ContactMessage = typeof contactMessages.$inferSelect;
export type AnalyticsEvent = typeof analyticsEvents.$inferSelect;
export type AuditLog = typeof auditLogs.$inferSelect;
