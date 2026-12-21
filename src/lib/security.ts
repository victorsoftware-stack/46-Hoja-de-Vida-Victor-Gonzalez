import { createHash } from "crypto";
import { z } from "zod";

/**
 * Strips HTML tags and ASCII control characters from untrusted input.
 */
export function sanitizeText(input: string): string {
  return input
    .replace(/<[^>]*>?/gm, "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim();
}

/**
 * Validates that a URL uses strict https:// (or relative / path for local assets).
 * Blocks javascript:, data:, vbscript:, file:, etc.
 */
export function isSafeUrl(value: string, allowRelative = false): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (allowRelative && trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export const safeHttpsUrlSchema = z
  .string()
  .max(255)
  .refine((val) => isSafeUrl(val, false), {
    message: "URL must use https://",
  });

export const safeAssetOrHttpsUrlSchema = z
  .string()
  .max(255)
  .refine((val) => isSafeUrl(val, true), {
    message: "URL must use https:// or a relative / path",
  });

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name is too short")
    .max(120, "Name is too long")
    .transform(sanitizeText),
  email: z.string().trim().email("Invalid email").max(160).toLowerCase(),
  company: z
    .string()
    .trim()
    .max(120)
    .optional()
    .default("")
    .transform(sanitizeText),
  opportunityType: z.enum(["fulltime", "freelance", "consulting", "other"]),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters")
    .max(2500, "Message is too long")
    .transform(sanitizeText),
  locale: z.enum(["es", "en"]).default("es"),
  website: z.string().max(200).optional().default(""), // Honeypot field
});

export const loginSchema = z.object({
  email: z.string().trim().email().max(160).toLowerCase(),
  password: z.string().min(8).max(128),
});

export const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(2).max(120).transform(sanitizeText),
  headlineEs: z.string().trim().min(4).max(200).transform(sanitizeText),
  headlineEn: z.string().trim().min(4).max(200).transform(sanitizeText),
  availabilityEs: z.string().trim().min(2).max(120).transform(sanitizeText),
  availabilityEn: z.string().trim().min(2).max(120).transform(sanitizeText),
  isAvailable: z.boolean(),
  location: z.string().trim().min(2).max(120).transform(sanitizeText),
  email: z.string().trim().email().max(160).toLowerCase(),
  githubUrl: safeHttpsUrlSchema,
  linkedinUrl: safeHttpsUrlSchema,
  websiteUrl: safeHttpsUrlSchema.optional().or(z.literal("")),
  summaryEs: z.string().trim().min(20).max(2000).transform(sanitizeText),
  summaryEn: z.string().trim().min(20).max(2000).transform(sanitizeText),
});

export const projectInputSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens"),
  titleEs: z.string().trim().min(2).max(160).transform(sanitizeText),
  titleEn: z.string().trim().min(2).max(160).transform(sanitizeText),
  summaryEs: z.string().trim().min(10).max(1000).transform(sanitizeText),
  summaryEn: z.string().trim().min(10).max(1000).transform(sanitizeText),
  problemEs: z.string().trim().min(10).max(1500).transform(sanitizeText),
  problemEn: z.string().trim().min(10).max(1500).transform(sanitizeText),
  solutionEs: z.string().trim().min(10).max(1500).transform(sanitizeText),
  solutionEn: z.string().trim().min(10).max(1500).transform(sanitizeText),
  roleEs: z.string().trim().min(2).max(120).transform(sanitizeText),
  roleEn: z.string().trim().min(2).max(120).transform(sanitizeText),
  impactEs: z.string().trim().min(2).max(220).transform(sanitizeText),
  impactEn: z.string().trim().min(2).max(220).transform(sanitizeText),
  category: z.string().trim().min(2).max(60).transform(sanitizeText),
  tags: z.array(z.string().trim().min(1).max(40).transform(sanitizeText)).max(12),
  liveUrl: safeHttpsUrlSchema.optional().or(z.literal("")),
  repoUrl: safeHttpsUrlSchema.optional().or(z.literal("")),
  imageUrl: safeAssetOrHttpsUrlSchema.optional().or(z.literal("")),
  featured: z.boolean().default(false),
});

export const experienceInputSchema = z.object({
  company: z.string().trim().min(2).max(120).transform(sanitizeText),
  roleEs: z.string().trim().min(2).max(160).transform(sanitizeText),
  roleEn: z.string().trim().min(2).max(160).transform(sanitizeText),
  location: z.string().trim().min(2).max(120).transform(sanitizeText),
  startDate: z.string().trim().min(4).max(30).transform(sanitizeText),
  endDate: z.string().trim().max(30).nullable().optional(),
  isCurrent: z.boolean().default(false),
  descriptionEs: z.string().trim().min(10).max(1500).transform(sanitizeText),
  descriptionEn: z.string().trim().min(10).max(1500).transform(sanitizeText),
  highlightsEs: z.array(z.string().trim().min(2).max(300).transform(sanitizeText)).max(10),
  highlightsEn: z.array(z.string().trim().min(2).max(300).transform(sanitizeText)).max(10),
});

export const messageStatusSchema = z.object({
  status: z.enum(["unread", "read", "archived"]),
});

/**
 * Hashes an IP address with a salt so raw IPs are never persisted.
 */
export function hashIp(ip: string): string {
  const salt = process.env.SESSION_SECRET ?? "default-anon-salt";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const rateLimitStore = new Map<string, RateLimitBucket>();

/**
 * Lightweight sliding-window in-memory rate limiter for serverless instances.
 */
export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  const current = rateLimitStore.get(key);

  if (!current || current.resetAt <= now) {
    const resetAt = now + windowMs;
    rateLimitStore.set(key, { count: 1, resetAt });
    return { allowed: true, remaining: maxRequests - 1, resetAt };
  }

  if (current.count >= maxRequests) {
    return { allowed: false, remaining: 0, resetAt: current.resetAt };
  }

  current.count += 1;
  return {
    allowed: true,
    remaining: maxRequests - current.count,
    resetAt: current.resetAt,
  };
}

export function resetRateLimitStore(): void {
  rateLimitStore.clear();
}
