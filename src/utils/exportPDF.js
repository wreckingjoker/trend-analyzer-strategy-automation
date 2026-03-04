import { jsPDF } from "jspdf";

// Strip emojis and unsupported Unicode characters (jsPDF Helvetica can't render them)
function clean(text) {
  return String(text || "")
    .replace(/[\u{1F300}-\u{1FFFF}]/gu, "")   // emoji ranges
    .replace(/[\u2600-\u27BF]/g, "")           // misc symbols, dingbats
    .replace(/[\uFE00-\uFE0F]/g, "")           // variation selectors
    .replace(/\s{2,}/g, " ")                   // collapse double spaces left by removed chars
    .trim();
}

export function exportScriptPDF(output, formData, selectedHookId = "A") {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const margin = 20;
  const pageWidth = doc.internal.pageSize.getWidth();   // 210mm
  const contentWidth = pageWidth - margin * 2;           // 170mm
  let y = margin;

  // ─── Helper: add text with overflow handling ────────────────────────────────
  const addText = (text, opts = {}) => {
    const { size = 10, bold = false, color = [26, 26, 26] } = opts;
    doc.setFontSize(size);
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(clean(text), contentWidth);
    const lineHeight = size * 0.4;
    if (y + lines.length * lineHeight > 270) {
      doc.addPage();
      y = margin;
    }
    doc.text(lines, margin, y);
    y += lines.length * lineHeight + 2;
  };

  // ─── Helper: orange section header ─────────────────────────────────────────
  const addSectionHeader = (title) => {
    y += 4;
    if (y + 12 > 270) { doc.addPage(); y = margin; }
    doc.setFillColor(255, 130, 63);
    doc.roundedRect(margin, y, contentWidth, 8, 2, 2, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(255, 255, 255);
    doc.text(title, margin + 3, y + 5.5);
    y += 12;
    doc.setTextColor(26, 26, 26);
  };

  // ─── Helper: light gray separator ──────────────────────────────────────────
  const addSeparator = () => {
    y += 2;
    doc.setDrawColor(229, 229, 229);
    doc.line(margin, y, pageWidth - margin, y);
    y += 4;
  };

  // ─── 1. Header Bar ──────────────────────────────────────────────────────────
  doc.setFillColor(255, 130, 63);
  doc.roundedRect(margin, y, contentWidth, 14, 3, 3, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(255, 255, 255);
  doc.text("JustSearch — Instagram Reel Script", margin + 4, y + 9);
  y += 18;

  // ─── 2. Meta Info ───────────────────────────────────────────────────────────
  addText(
    `Client: ${formData.clientName}   |   Industry: ${formData.industry}   |   Duration: ${formData.duration}`,
    { size: 9, color: [100, 100, 100] }
  );
  addText(
    `Generated: ${new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}`,
    { size: 9, color: [150, 150, 150] }
  );
  addSeparator();

  // ─── 3. Trending Insight ────────────────────────────────────────────────────
  addSectionHeader("TRENDING INSIGHT");
  addText(clean(output.trending_insight));

  // ─── 4. Selected Hook ───────────────────────────────────────────────────────
  addSectionHeader("SELECTED HOOK");
  const selectedHook = output.hooks?.find((h) => h.id === selectedHookId) || output.hooks?.[0];
  if (selectedHook) {
    addText(`[${clean(selectedHook.style)}]`, { size: 9, color: [255, 130, 63] });
    addText(clean(selectedHook.text), { bold: true });
  }

  // ─── 5. Full Script ─────────────────────────────────────────────────────────
  addSectionHeader("FULL SCRIPT");
  ["hook", "setup", "value", "cta"].forEach((key) => {
    const section = output.script?.[key];
    if (!section) return;
    addText(`[${section.timestamp}]  ${key.toUpperCase()}`, { bold: true, size: 9, color: [255, 130, 63] });
    addText(clean(section.text));
    y += 2;
  });

  // ─── 6. Visual Notes ────────────────────────────────────────────────────────
  addSectionHeader("VISUAL NOTES");
  addText(clean(output.visual_notes));

  // ─── 7. Caption + Hashtags ──────────────────────────────────────────────────
  addSectionHeader("CAPTION");
  addText(clean(output.caption));
  y += 2;
  if (output.hashtags?.length) {
    addText(`Hashtags: ${output.hashtags.map(clean).join("  ")}`, { size: 9, color: [100, 100, 100] });
  }
  if (output.keywords?.length) {
    y += 2;
    addText("SEO Keywords (UAE optimised):", { bold: true, size: 9, color: [60, 120, 60] });
    addText(output.keywords.map(clean).join("  |  "), { size: 9, color: [80, 80, 80] });
  }

  // ─── 8. Virality Score (conditional) ────────────────────────────────────────
  if (output.virality_score) {
    addSectionHeader(`VIRALITY SCORE: ${output.virality_score.score}/100`);
    addText(clean(output.virality_score.reasoning));
  }

  // ─── 9. A/B Variant (conditional) ───────────────────────────────────────────
  if (output.ab_variant) {
    addSectionHeader("A/B VARIANT");
    addText("Alternative Hook:", { bold: true, size: 9, color: [255, 130, 63] });
    addText(clean(output.ab_variant.hook));
    y += 2;
    addText("Alternative Caption:", { bold: true, size: 9, color: [255, 130, 63] });
    addText(clean(output.ab_variant.caption));
  }

  // ─── 10. Footer (all pages) ──────────────────────────────────────────────────
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(180, 180, 180);
    doc.text(
      `JustSearch Digital Agency — Confidential   |   Page ${i} of ${pageCount}`,
      margin,
      doc.internal.pageSize.getHeight() - 8
    );
  }

  // ─── Save ────────────────────────────────────────────────────────────────────
  doc.save(`${formData.clientName}_reel_script_${Date.now()}.pdf`);
}
