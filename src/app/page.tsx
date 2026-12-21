import { getPublicCvData } from "@/lib/cv-service";
import { LandingClient } from "@/components/LandingClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getPublicCvData();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: data.profile.fullName,
    jobTitle: data.profile.headlineEn,
    description: data.profile.summaryEn,
    url: data.profile.websiteUrl || "https://victor-gonzalez-cv.vercel.app",
    sameAs: [data.profile.githubUrl, data.profile.linkedinUrl].filter(Boolean),
    address: {
      "@type": "PostalAddress",
      addressLocality: data.profile.location,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <LandingClient initialData={data} />
    </>
  );
}
