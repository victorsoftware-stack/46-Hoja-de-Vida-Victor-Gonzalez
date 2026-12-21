import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/ThemeProvider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://victor-gonzalez-cv.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Víctor González · Arquitecto de Software Senior & Full-Stack",
    template: "%s | Víctor González",
  },
  description:
    "Hoja de Vida Interactiva y Portafolio Profesional de Víctor González. Arquitectura Cloud-Native, Next.js, TypeScript, Neon PostgreSQL y DevSecOps.",
  keywords: [
    "Víctor González",
    "Software Architect",
    "Arquitecto de Software",
    "Full-Stack TypeScript",
    "Next.js",
    "Neon PostgreSQL",
    "DevSecOps",
    "CV",
    "Portafolio",
  ],
  openGraph: {
    type: "profile",
    locale: "es_CO",
    alternateLocale: "en_US",
    url: siteUrl,
    title: "Víctor González · Arquitecto de Software Senior & Full-Stack",
    description:
      "CV Interactivo bilingüe (ES/EN), casos de estudio, descarga ATS PDF y contacto directo.",
    siteName: "Víctor González CV",
  },
  twitter: {
    card: "summary_large_image",
    title: "Víctor González · Arquitecto de Software Senior",
    description: "CV Interactivo, Portafolio de Proyectos y Descarga ATS PDF.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col cv-grid-bg text-slate-900 dark:text-slate-100 transition-colors duration-200">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
