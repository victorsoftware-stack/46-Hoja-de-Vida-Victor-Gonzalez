import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import type { PublicCvData } from "./cv-service";
import { getDictionary, type Locale } from "./i18n";

/**
 * Normalizes text to WinAnsi-safe characters so StandardFonts in pdf-lib never throw.
 */
function toWinAnsiSafe(text: string): string {
  return text
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u00B7/g, "|")
    .replace(/\u2022/g, "-")
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, "");
}

function wrapText(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const safe = toWinAnsiSafe(text);
  const words = safe.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [""];
}

export async function generateAtsCvPdf(
  data: PublicCvData,
  locale: Locale
): Promise<Uint8Array> {
  const t = getDictionary(locale).pdf;
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(`${data.profile.fullName} - CV (${locale.toUpperCase()})`);
  pdfDoc.setAuthor(toWinAnsiSafe(data.profile.fullName));
  pdfDoc.setSubject(
    toWinAnsiSafe(locale === "es" ? data.profile.headlineEs : data.profile.headlineEn)
  );

  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const pageWidth = 595.28; // A4
  const pageHeight = 841.89;
  const marginX = 48;
  const marginTop = 48;
  const marginBottom = 48;
  const maxWidth = pageWidth - marginX * 2;

  const darkSlate = rgb(0.09, 0.13, 0.22);
  const mutedGray = rgb(0.32, 0.37, 0.45);
  const accentBlue = rgb(0.15, 0.39, 0.92);
  const dividerGray = rgb(0.84, 0.87, 0.91);

  let page: PDFPage = pdfDoc.addPage([pageWidth, pageHeight]);
  let y = pageHeight - marginTop;

  const ensureSpace = (needed: number) => {
    if (y - needed < marginBottom) {
      page = pdfDoc.addPage([pageWidth, pageHeight]);
      y = pageHeight - marginTop;
    }
  };

  const drawSectionHeading = (title: string) => {
    ensureSpace(32);
    y -= 8;
    page.drawText(toWinAnsiSafe(title), {
      x: marginX,
      y,
      size: 11,
      font: fontBold,
      color: accentBlue,
    });
    y -= 5;
    page.drawLine({
      start: { x: marginX, y },
      end: { x: pageWidth - marginX, y },
      thickness: 0.75,
      color: dividerGray,
    });
    y -= 14;
  };

  const drawWrapped = (
    text: string,
    options: { font?: PDFFont; size?: number; color?: ReturnType<typeof rgb>; indent?: number; lineHeight?: number } = {}
  ) => {
    const font = options.font ?? fontRegular;
    const size = options.size ?? 9.5;
    const color = options.color ?? darkSlate;
    const indent = options.indent ?? 0;
    const lineHeight = options.lineHeight ?? size + 4;

    const lines = wrapText(text, font, size, maxWidth - indent);
    for (const line of lines) {
      ensureSpace(lineHeight + 2);
      page.drawText(line, { x: marginX + indent, y, size, font, color });
      y -= lineHeight;
    }
  };

  // Header
  drawWrapped(data.profile.fullName, { font: fontBold, size: 20, color: darkSlate, lineHeight: 24 });
  drawWrapped(locale === "es" ? data.profile.headlineEs : data.profile.headlineEn, {
    font: fontBold,
    size: 11,
    color: accentBlue,
    lineHeight: 16,
  });

  const contactLine = [
    data.profile.location,
    data.profile.email,
    data.profile.githubUrl,
    data.profile.linkedinUrl,
  ]
    .filter(Boolean)
    .join("  |  ");

  drawWrapped(contactLine, { font: fontRegular, size: 8.5, color: mutedGray, lineHeight: 13 });
  y -= 4;

  // Summary
  drawSectionHeading(t.summary);
  drawWrapped(locale === "es" ? data.profile.summaryEs : data.profile.summaryEn, {
    size: 9.5,
    lineHeight: 13.5,
  });

  // Experience
  if (data.experiences.length > 0) {
    drawSectionHeading(t.experience);
    for (const exp of data.experiences) {
      ensureSpace(46);
      const role = locale === "es" ? exp.roleEs : exp.roleEn;
      const period = `${exp.startDate} - ${exp.isCurrent ? t.present : exp.endDate ?? ""}`;
      drawWrapped(`${role} | ${exp.company}`, { font: fontBold, size: 10, lineHeight: 14 });
      drawWrapped(`${exp.location} | ${period}`, {
        font: fontRegular,
        size: 8.5,
        color: mutedGray,
        lineHeight: 12,
      });
      drawWrapped(locale === "es" ? exp.descriptionEs : exp.descriptionEn, {
        size: 9.2,
        lineHeight: 13,
      });
      const highlights = locale === "es" ? exp.highlightsEs : exp.highlightsEn;
      for (const h of highlights) {
        drawWrapped(`- ${h}`, { size: 9, indent: 10, lineHeight: 12.5 });
      }
      y -= 6;
    }
  }

  // Skills
  if (data.skills.length > 0) {
    drawSectionHeading(t.skills);
    const grouped = new Map<string, string[]>();
    for (const skill of data.skills) {
      const cat = locale === "es" ? skill.categoryEs : skill.categoryEn;
      const list = grouped.get(cat) ?? [];
      list.push(skill.name);
      grouped.set(cat, list);
    }
    for (const [category, items] of grouped.entries()) {
      drawWrapped(`${category}: ${items.join(", ")}`, { size: 9.2, lineHeight: 13.5 });
    }
    y -= 4;
  }

  // Education
  if (data.educations.length > 0) {
    drawSectionHeading(t.education);
    for (const edu of data.educations) {
      ensureSpace(34);
      const degree = locale === "es" ? edu.degreeEs : edu.degreeEn;
      drawWrapped(`${degree} - ${edu.institution} (${edu.startDate} - ${edu.endDate ?? t.present})`, {
        font: fontBold,
        size: 9.5,
        lineHeight: 13.5,
      });
      drawWrapped(locale === "es" ? edu.descriptionEs : edu.descriptionEn, {
        size: 9,
        color: mutedGray,
        lineHeight: 12.5,
      });
      y -= 4;
    }
  }

  // Featured Projects
  if (data.projects.length > 0) {
    drawSectionHeading(t.projects);
    for (const proj of data.projects.slice(0, 4)) {
      ensureSpace(36);
      const title = locale === "es" ? proj.titleEs : proj.titleEn;
      const summary = locale === "es" ? proj.summaryEs : proj.summaryEn;
      const impact = locale === "es" ? proj.impactEs : proj.impactEn;
      drawWrapped(`${title} (${proj.tags.join(", ")})`, {
        font: fontBold,
        size: 9.5,
        lineHeight: 13.5,
      });
      drawWrapped(`${summary} | ${impact}`, {
        size: 9,
        color: mutedGray,
        lineHeight: 12.5,
      });
      y -= 4;
    }
  }

  return pdfDoc.save();
}
