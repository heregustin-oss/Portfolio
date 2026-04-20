import jsPDF from "jspdf";
import type { Profile, Skill } from "@shared/schema";

interface ResumeData {
  profile: Profile;
  skills: Skill[];
  experience: {
    company: string; position: string; startDate: string;
    endDate?: string | null; description: string; location?: string | null;
  }[];
  education: {
    institution: string; degree: string; field: string;
    startDate: string; endDate?: string | null; description?: string | null;
  }[];
  projects: {
    title: string; description: string; techStack: string[];
    liveUrl?: string | null; githubUrl?: string | null;
  }[];
}

// ── Professional light palette — no bright/dark colors ──────────────
const C = {
  black:   [20, 20, 20]   as [number,number,number],
  dark:    [40, 40, 40]   as [number,number,number],
  mid:     [80, 80, 80]   as [number,number,number],
  muted:   [130, 130, 130] as [number,number,number],
  link:    [30, 80, 160]  as [number,number,number],   // subtle blue, only for links
  divider: [200, 200, 200] as [number,number,number],
  tagBg:   [240, 240, 240] as [number,number,number],
  tagFg:   [60, 60, 60]   as [number,number,number],
  white:   [255, 255, 255] as [number,number,number],
};

const PAGE_W = 210;
const PAGE_H = 297;
const ML = 18;   // margin left
const MR = 18;   // margin right
const CONTENT_W = PAGE_W - ML - MR;

export async function generateResumePDF(data: ResumeData): Promise<void> {
  const { profile, skills, experience, education, projects } = data;
  const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

  // White background
  pdf.setFillColor(...C.white);
  pdf.rect(0, 0, PAGE_W, PAGE_H, "F");

  let y = 20;

  // ─────────────────────────────────────────────────────────────────
  // HEADER — Name + contact on same page, no colored box
  // ─────────────────────────────────────────────────────────────────

  // Photo (small, top-right)
  if (profile.profilePhotoUrl) {
    try {
      const imgData = await loadImage(profile.profilePhotoUrl);
      const photoSize = 24;
      pdf.addImage(imgData, "JPEG", PAGE_W - MR - photoSize, y - 4, photoSize, photoSize);
    } catch (_) { /* skip if fails */ }
  }

  // Name
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(24);
  pdf.setTextColor(...C.black);
  pdf.text(profile.name, ML, y);
  y += 9;

  // Tagline / intro (1 line only in header)
  if (profile.intro) {
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    pdf.setTextColor(...C.mid);
    const tagLine = pdf.splitTextToSize(profile.intro, CONTENT_W - 30)[0];
    pdf.text(tagLine, ML, y);
    y += 6;
  }

  // Contact row — inline, separated by  |
  const contactParts: { label: string; url?: string }[] = [];
  if (profile.email)    contactParts.push({ label: profile.email, url: `mailto:${profile.email}` });
  if (profile.phone)    contactParts.push({ label: profile.phone, url: `tel:${profile.phone}` });
  if (profile.github)   contactParts.push({ label: profile.github.replace("https://", ""), url: profile.github });
  if (profile.linkedin) contactParts.push({ label: profile.linkedin.replace("https://", ""), url: profile.linkedin });

  if (contactParts.length > 0) {
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    let cx = ML;
    contactParts.forEach((part, i) => {
      const sep = i < contactParts.length - 1 ? "  |  " : "";
      const fullText = part.label + sep;
      const tw = pdf.getTextWidth(part.label);
      pdf.setTextColor(...C.link);
      if (part.url) {
        pdf.textWithLink(part.label, cx, y, { url: part.url });
        // underline
        pdf.setDrawColor(...C.link);
        pdf.setLineWidth(0.15);
        pdf.line(cx, y + 0.4, cx + tw, y + 0.4);
      } else {
        pdf.text(part.label, cx, y);
      }
      cx += tw;
      if (sep) {
        pdf.setTextColor(...C.muted);
        pdf.text(sep, cx, y);
        cx += pdf.getTextWidth(sep);
      }
    });
    y += 5;
  }

  // Full-width rule under header
  y += 3;
  pdf.setDrawColor(...C.black);
  pdf.setLineWidth(0.6);
  pdf.line(ML, y, PAGE_W - MR, y);
  y += 7;

  // ─────────────────────────────────────────────────────────────────
  // HELPERS
  // ─────────────────────────────────────────────────────────────────

  const checkBreak = (needed: number) => {
    if (y + needed > PAGE_H - 16) {
      pdf.addPage();
      pdf.setFillColor(...C.white);
      pdf.rect(0, 0, PAGE_W, PAGE_H, "F");
      y = 18;
    }
  };

  const sectionHeader = (title: string) => {
    checkBreak(14);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(9.5);
    pdf.setTextColor(...C.black);
    pdf.text(title.toUpperCase(), ML, y);
    y += 2;
    pdf.setDrawColor(...C.divider);
    pdf.setLineWidth(0.4);
    pdf.line(ML, y, PAGE_W - MR, y);
    y += 5;
  };

  // ─────────────────────────────────────────────────────────────────
  // SKILLS — compact, grouped, before experience
  // ─────────────────────────────────────────────────────────────────
  if (skills.length > 0) {
    sectionHeader("Skills");

    const grouped: Record<string, string[]> = {};
    for (const s of skills) {
      if (!grouped[s.category]) grouped[s.category] = [];
      grouped[s.category].push(s.name);
    }

    for (const [cat, names] of Object.entries(grouped)) {
      checkBreak(6);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(8.5);
      pdf.setTextColor(...C.dark);
      pdf.text(`${cat}:`, ML, y);
      const labelW = pdf.getTextWidth(`${cat}:`) + 3;

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(8.5);
      pdf.setTextColor(...C.mid);
      const skillLine = names.join("  ·  ");
      const skillLines = pdf.splitTextToSize(skillLine, CONTENT_W - labelW);
      pdf.text(skillLines[0], ML + labelW, y);
      y += 5;
      if (skillLines.length > 1) {
        for (let li = 1; li < skillLines.length; li++) {
          checkBreak(5);
          pdf.text(skillLines[li], ML + labelW, y);
          y += 5;
        }
      }
    }
    y += 3;
  }

  // ─────────────────────────────────────────────────────────────────
  // EXPERIENCE
  // ─────────────────────────────────────────────────────────────────
  if (experience.length > 0) {
    sectionHeader("Work Experience");

    for (const exp of experience) {
      checkBreak(22);

      // Position + date
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(10);
      pdf.setTextColor(...C.dark);
      pdf.text(exp.position, ML, y);

      const dateStr = `${exp.startDate} – ${exp.endDate || "Present"}`;
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(8.5);
      pdf.setTextColor(...C.muted);
      pdf.text(dateStr, PAGE_W - MR, y, { align: "right" });
      y += 5;

      // Company + location
      const companyLine = exp.location ? `${exp.company}, ${exp.location}` : exp.company;
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(9);
      pdf.setTextColor(...C.mid);
      pdf.text(companyLine, ML, y);
      y += 5;

      // Bullets
      const bullets = exp.description.split(/\n|•/).map((b) => b.trim()).filter(Boolean);
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(8.5);
      pdf.setTextColor(...C.dark);
      for (const bullet of bullets.slice(0, 4)) {
        checkBreak(5);
        const lines = pdf.splitTextToSize(`• ${bullet}`, CONTENT_W - 3);
        lines.forEach((line: string) => {
          pdf.text(line, ML + 2, y);
          y += 4.5;
        });
      }
      y += 5;
    }
  }

  // ─────────────────────────────────────────────────────────────────
  // EDUCATION
  // ─────────────────────────────────────────────────────────────────
  if (education.length > 0) {
    sectionHeader("Education");

    for (const edu of education) {
      checkBreak(18);

      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(10);
      pdf.setTextColor(...C.dark);
      pdf.text(`${edu.degree} in ${edu.field}`, ML, y);

      const dateStr = `${edu.startDate} – ${edu.endDate || "Present"}`;
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(8.5);
      pdf.setTextColor(...C.muted);
      pdf.text(dateStr, PAGE_W - MR, y, { align: "right" });
      y += 5;

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(9);
      pdf.setTextColor(...C.mid);
      pdf.text(edu.institution, ML, y);
      y += 5;

      if (edu.description) {
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(8.5);
        pdf.setTextColor(...C.dark);
        const lines = pdf.splitTextToSize(edu.description, CONTENT_W);
        lines.slice(0, 2).forEach((line: string) => {
          pdf.text(line, ML, y); y += 4.5;
        });
      }
      y += 4;
    }
  }

  // ─────────────────────────────────────────────────────────────────
  // PROJECTS
  // ─────────────────────────────────────────────────────────────────
  if (projects.length > 0) {
    sectionHeader("Projects");

    for (const project of projects.slice(0, 4)) {
      checkBreak(22);

      // Title
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(10);
      pdf.setTextColor(...C.dark);
      pdf.text(project.title, ML, y);

      // Links right-aligned
      let linkX = PAGE_W - MR;
      if (project.githubUrl) {
        const label = "GitHub";
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(8.5);
        pdf.setTextColor(...C.link);
        const lw = pdf.getTextWidth(label);
        pdf.textWithLink(label, linkX - lw, y, { url: project.githubUrl });
        pdf.setDrawColor(...C.link);
        pdf.setLineWidth(0.15);
        pdf.line(linkX - lw, y + 0.4, linkX, y + 0.4);
        linkX -= lw + 6;
      }
      if (project.liveUrl) {
        const label = "Live Demo";
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(8.5);
        pdf.setTextColor(...C.link);
        const lw = pdf.getTextWidth(label);
        pdf.textWithLink(label, linkX - lw, y, { url: project.liveUrl });
        pdf.setDrawColor(...C.link);
        pdf.setLineWidth(0.15);
        pdf.line(linkX - lw, y + 0.4, linkX, y + 0.4);
      }
      y += 5;

      // Tech tags — plain, light gray pill
      if (project.techStack?.length) {
        let tagX = ML;
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(7.5);
        for (const tag of project.techStack.slice(0, 7)) {
          const tw = pdf.getTextWidth(tag) + 5;
          if (tagX + tw > PAGE_W - MR) break;
          pdf.setFillColor(...C.tagBg);
          pdf.roundedRect(tagX, y - 3, tw, 4.5, 1, 1, "F");
          pdf.setTextColor(...C.tagFg);
          pdf.text(tag, tagX + 2.5, y);
          tagX += tw + 2;
        }
        y += 6;
      }

      // Description
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(8.5);
      pdf.setTextColor(...C.dark);
      const descLines = pdf.splitTextToSize(project.description, CONTENT_W);
      descLines.slice(0, 2).forEach((line: string) => {
        pdf.text(line, ML, y); y += 4.5;
      });
      y += 5;
    }
  }

  // ─────────────────────────────────────────────────────────────────
  // "Learn More" website link at the very end
  // ─────────────────────────────────────────────────────────────────
  checkBreak(16);
  y += 4;
  pdf.setDrawColor(...C.divider);
  pdf.setLineWidth(0.4);
  pdf.line(ML, y, PAGE_W - MR, y);
  y += 7;

  const siteUrl = window.location.origin;
  pdf.setFont("helvetica", "italic");
  pdf.setFontSize(8.5);
  pdf.setTextColor(...C.mid);
  const learnMoreLabel = `For the full portfolio and more details, visit: `;
  const learnMoreW = pdf.getTextWidth(learnMoreLabel);
  pdf.text(learnMoreLabel, ML, y);
  pdf.setFont("helvetica", "normal");
  pdf.setTextColor(...C.link);
  pdf.textWithLink(siteUrl, ML + learnMoreW, y, { url: siteUrl });
  const siteW = pdf.getTextWidth(siteUrl);
  pdf.setDrawColor(...C.link);
  pdf.setLineWidth(0.15);
  pdf.line(ML + learnMoreW, y + 0.4, ML + learnMoreW + siteW, y + 0.4);

  // ─────────────────────────────────────────────────────────────────
  // FOOTER — every page: name + page number
  // ─────────────────────────────────────────────────────────────────
  const totalPages = pdf.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    pdf.setPage(p);
    pdf.setDrawColor(...C.divider);
    pdf.setLineWidth(0.3);
    pdf.line(ML, PAGE_H - 10, PAGE_W - MR, PAGE_H - 10);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(7.5);
    pdf.setTextColor(...C.muted);
    pdf.text(profile.name, ML, PAGE_H - 6);
    pdf.text(`${p} / ${totalPages}`, PAGE_W - MR, PAGE_H - 6, { align: "right" });
  }

  pdf.save(`${profile.name.replace(/\s+/g, "_")}_Resume.pdf`);
}

function loadImage(src: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      canvas.getContext("2d")!.drawImage(img, 0, 0);
      resolve(canvas.toDataURL("image/jpeg", 0.92));
    };
    img.onerror = reject;
    img.src = src.startsWith("/") ? window.location.origin + src : src;
  });
}
