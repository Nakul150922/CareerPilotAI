import type { jsPDF as JsPdfInstance } from 'jspdf';

export interface DecisionBriefPdfInput {
  mode: string;
  question?: string;
  generatedAt: string;
  advice: {
    summary: string;
    recommendedPaths?: string[];
    skillGapsAndRoadmap?: string[];
    interviewPrep?: string[];
    negotiationSuggestions?: string[];
    keyTradeOffs: string[];
    practicalSteps: string[];
    questionsToResolve: string[];
    uncertaintyDisclosures?: string[];
    evidenceCaveat: string;
  };
}

export interface DocumentAnalysisPdfInput {
  fileName: string;
  sizeLabel: string;
  analysis: {
    documentCategory?: string;
    documentTitle: string;
    documentType: string;
    extractionNote?: string;
    executiveSummary: string;
    keyPoints: string[];
    structuredData: Array<{
      category: string;
      label: string;
      value: string;
      sourceNote: string;
    }>;
    risksAndCaveats: string[];
    recommendedNextActions?: string[];
    missingOrUnverifiedDetails?: string[];
  };
  qaHistory: Array<{
    question: string;
    answer: string;
  }>;
}

function sanitizePdfText(input: string): string {
  return input
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2192/g, '->')
    .replace(/\u2190/g, '<-')
    .replace(/\u2265/g, '>=')
    .replace(/\u2264/g, '<=')
    .replace(/\u2022/g, '-')
    .replace(/[^\x09\x0A\x0D\x20-\xFF]/g, ' ')
    .trim();
}

function slugifyFileName(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/\.[^/.]+$/, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

class PdfWriter {
  readonly doc: JsPdfInstance;
  readonly pageWidth: number;
  readonly pageHeight: number;
  readonly margin = 16;
  readonly contentWidth: number;
  y: number;

  constructor(JsPdfCtor: typeof JsPdfInstance) {
    this.doc = new JsPdfCtor({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    this.pageWidth = this.doc.internal.pageSize.getWidth();
    this.pageHeight = this.doc.internal.pageSize.getHeight();
    this.contentWidth = this.pageWidth - this.margin * 2;
    this.y = this.margin;
  }

  ensureSpace(requiredMm: number) {
    if (this.y + requiredMm > this.pageHeight - 18) {
      this.doc.addPage();
      this.y = this.margin;
    }
  }

  drawHeader(kicker: string, title: string, metaLine: string) {
    this.doc.setFont('helvetica', 'bold');
    this.doc.setFontSize(9);
    this.doc.setTextColor(100, 127, 45);
    this.doc.text(sanitizePdfText(kicker.toUpperCase()), this.margin, this.y);
    this.y += 6;

    this.doc.setFont('helvetica', 'bold');
    this.doc.setFontSize(17);
    this.doc.setTextColor(22, 28, 18);
    const titleLines = this.doc.splitTextToSize(sanitizePdfText(title), this.contentWidth);
    this.doc.text(titleLines, this.margin, this.y);
    this.y += titleLines.length * 7 + 1;

    this.doc.setFont('helvetica', 'normal');
    this.doc.setFontSize(9);
    this.doc.setTextColor(96, 106, 88);
    const metaLines = this.doc.splitTextToSize(sanitizePdfText(metaLine), this.contentWidth);
    this.doc.text(metaLines, this.margin, this.y);
    this.y += metaLines.length * 4.5 + 3;

    this.doc.setDrawColor(134, 164, 78);
    this.doc.setLineWidth(0.6);
    this.doc.line(this.margin, this.y, this.pageWidth - this.margin, this.y);
    this.y += 7;
  }

  drawSectionTitle(heading: string) {
    this.ensureSpace(12);
    this.doc.setFont('helvetica', 'bold');
    this.doc.setFontSize(10.5);
    this.doc.setTextColor(82, 107, 35);
    this.doc.text(sanitizePdfText(heading.toUpperCase()), this.margin, this.y);
    this.y += 5.5;
  }

  drawParagraph(text: string, fontSize = 10, color: [number, number, number] = [32, 39, 27]) {
    const clean = sanitizePdfText(text);
    if (!clean) return;
    this.doc.setFont('helvetica', 'normal');
    this.doc.setFontSize(fontSize);
    this.doc.setTextColor(color[0], color[1], color[2]);
    const lines = this.doc.splitTextToSize(clean, this.contentWidth);
    const lineHeight = fontSize * 0.45 + 0.6;
    for (const line of lines) {
      this.ensureSpace(lineHeight + 2);
      this.doc.text(line, this.margin, this.y);
      this.y += lineHeight;
    }
    this.y += 3;
  }

  drawCalloutBox(label: string, body: string) {
    const cleanBody = sanitizePdfText(body);
    if (!cleanBody) return;
    this.doc.setFont('helvetica', 'normal');
    this.doc.setFontSize(9.5);
    const lines = this.doc.splitTextToSize(cleanBody, this.contentWidth - 8);
    const lineHeight = 4.6;
    const boxHeight = 8 + lines.length * lineHeight;

    this.ensureSpace(boxHeight + 4);
    this.doc.setFillColor(245, 246, 239);
    this.doc.setDrawColor(210, 218, 198);
    this.doc.setLineWidth(0.35);
    this.doc.roundedRect(this.margin, this.y, this.contentWidth, boxHeight, 2, 2, 'FD');

    this.doc.setFont('helvetica', 'bold');
    this.doc.setFontSize(8.5);
    this.doc.setTextColor(88, 99, 79);
    this.doc.text(sanitizePdfText(label.toUpperCase()), this.margin + 4, this.y + 5);

    this.doc.setFont('helvetica', 'normal');
    this.doc.setFontSize(9.5);
    this.doc.setTextColor(32, 39, 27);
    this.doc.text(lines, this.margin + 4, this.y + 10);
    this.y += boxHeight + 5;
  }

  drawBulletList(items: string[], numbered = false) {
    items.forEach((item, index) => {
      const clean = sanitizePdfText(item);
      if (!clean) return;
      const prefix = numbered ? `${String(index + 1).padStart(2, '0')}.` : '-';
      const indent = numbered ? 8 : 5;
      this.doc.setFont('helvetica', 'normal');
      this.doc.setFontSize(10);
      const lines = this.doc.splitTextToSize(clean, this.contentWidth - indent);
      const lineHeight = 4.8;
      this.ensureSpace(lines.length * lineHeight + 2);

      this.doc.setFont('helvetica', 'bold');
      this.doc.setTextColor(82, 107, 35);
      this.doc.text(prefix, this.margin, this.y);

      this.doc.setFont('helvetica', 'normal');
      this.doc.setTextColor(40, 48, 34);
      lines.forEach((line: string, lineIdx: number) => {
        if (lineIdx > 0) this.ensureSpace(lineHeight + 2);
        this.doc.text(line, this.margin + indent, this.y);
        this.y += lineHeight;
      });
      this.y += 1.6;
    });
    this.y += 2;
  }

  drawStructuredTable(
    rows: Array<{ category: string; label: string; value: string; sourceNote: string }>
  ) {
    if (rows.length === 0) return;

    const colWidths = [30, 44, 48, this.contentWidth - 122];
    const headers = ['Category', 'Field', 'Value', 'Reference'];

    const drawHeaderRow = () => {
      this.ensureSpace(10);
      this.doc.setFillColor(235, 239, 225);
      this.doc.setDrawColor(198, 208, 184);
      this.doc.rect(this.margin, this.y, this.contentWidth, 7.5, 'FD');
      this.doc.setFont('helvetica', 'bold');
      this.doc.setFontSize(8.5);
      this.doc.setTextColor(40, 48, 34);
      let x = this.margin + 2;
      headers.forEach((h, i) => {
        this.doc.text(h, x, this.y + 5);
        x += colWidths[i];
      });
      this.y += 7.5;
    };

    drawHeaderRow();

    rows.forEach((row) => {
      const cells = [row.category, row.label, row.value, row.sourceNote].map((c) =>
        sanitizePdfText(c || '-')
      );
      this.doc.setFont('helvetica', 'normal');
      this.doc.setFontSize(8.5);
      const wrappedCols = cells.map((cell, idx) =>
        this.doc.splitTextToSize(cell, Math.max(16, colWidths[idx] - 4))
      );
      const maxLines = Math.max(...wrappedCols.map((c) => c.length), 1);
      const rowHeight = maxLines * 4 + 4;

      if (this.y + rowHeight > this.pageHeight - 18) {
        this.doc.addPage();
        this.y = this.margin;
        drawHeaderRow();
      }

      this.doc.setDrawColor(220, 226, 210);
      this.doc.rect(this.margin, this.y, this.contentWidth, rowHeight, 'S');

      let x = this.margin + 2;
      wrappedCols.forEach((lines, idx) => {
        this.doc.setFont('helvetica', idx === 1 ? 'bold' : 'normal');
        this.doc.setTextColor(idx === 3 ? 88 : 32, idx === 3 ? 99 : 39, idx === 3 ? 79 : 27);
        this.doc.text(lines, x, this.y + 4.5);
        x += colWidths[idx];
      });

      this.y += rowHeight;
    });

    this.y += 5;
  }

  addFootersAndSave(fileName: string) {
    const totalPages = this.doc.getNumberOfPages();
    for (let page = 1; page <= totalPages; page++) {
      this.doc.setPage(page);
      this.doc.setDrawColor(220, 226, 210);
      this.doc.setLineWidth(0.3);
      this.doc.line(this.margin, this.pageHeight - 13, this.pageWidth - this.margin, this.pageHeight - 13);

      this.doc.setFont('helvetica', 'normal');
      this.doc.setFontSize(8);
      this.doc.setTextColor(110, 120, 100);
      this.doc.text(
        'CareerPilot AI  |  Evidence-backed decision record',
        this.margin,
        this.pageHeight - 8
      );
      this.doc.text(
        `Page ${page} of ${totalPages}`,
        this.pageWidth - this.margin,
        this.pageHeight - 8,
        { align: 'right' }
      );
    }

    this.doc.save(fileName);
  }
}

export async function exportDecisionBriefPdf(input: DecisionBriefPdfInput): Promise<void> {
  const { jsPDF } = await import('jspdf');
  const writer = new PdfWriter(jsPDF);
  const isNegotiation = input.mode === 'negotiation_coach';
  const title = isNegotiation ? 'Negotiation & Offer Brief' : 'Career Decision Brief';
  const formattedDate = input.generatedAt
    ? new Date(input.generatedAt).toLocaleString()
    : new Date().toLocaleString();

  writer.drawHeader(
    'CareerPilot AI · Structured Decision Support',
    title,
    `Generated ${formattedDate} · Guidance only — verify market specifics independently`
  );

  if (input.question && input.question.trim()) {
    writer.drawCalloutBox('Decision Prompt', input.question);
  }

  writer.drawSectionTitle('Summary');
  writer.drawParagraph(input.advice.summary);

  if (input.advice.recommendedPaths && input.advice.recommendedPaths.length > 0) {
    writer.drawSectionTitle('Career Paths & Strategic Options');
    writer.drawBulletList(input.advice.recommendedPaths, false);
  }

  if (input.advice.skillGapsAndRoadmap && input.advice.skillGapsAndRoadmap.length > 0) {
    writer.drawSectionTitle('Skill Gap Analysis & Learning Roadmap');
    writer.drawBulletList(input.advice.skillGapsAndRoadmap, true);
  }

  if (input.advice.interviewPrep && input.advice.interviewPrep.length > 0) {
    writer.drawSectionTitle('Interview & Portfolio Preparation');
    writer.drawBulletList(input.advice.interviewPrep, false);
  }

  if (input.advice.negotiationSuggestions && input.advice.negotiationSuggestions.length > 0) {
    writer.drawSectionTitle('Compensation & Scope Negotiation Levers');
    writer.drawBulletList(input.advice.negotiationSuggestions, false);
  }

  if (input.advice.keyTradeOffs.length > 0) {
    writer.drawSectionTitle('Key Trade-Offs & Risks');
    writer.drawBulletList(input.advice.keyTradeOffs, false);
  }

  if (input.advice.practicalSteps.length > 0) {
    writer.drawSectionTitle('Practical Steps & Talking Points');
    writer.drawBulletList(input.advice.practicalSteps, true);
  }

  if (input.advice.questionsToResolve.length > 0) {
    writer.drawSectionTitle('Questions to Resolve Before Committing');
    writer.drawBulletList(input.advice.questionsToResolve, false);
  }

  if (input.advice.uncertaintyDisclosures && input.advice.uncertaintyDisclosures.length > 0) {
    writer.drawSectionTitle('Uncertainty & Missing Context Disclosures');
    writer.drawBulletList(input.advice.uncertaintyDisclosures, false);
  }

  if (input.advice.evidenceCaveat) {
    writer.drawCalloutBox('Evidence Caveat', input.advice.evidenceCaveat);
  }

  const fileSlug = isNegotiation ? 'careerpilot-negotiation-brief' : 'careerpilot-decision-brief';
  writer.addFootersAndSave(`${fileSlug}.pdf`);
}

export async function exportDocumentAnalysisPdf(input: DocumentAnalysisPdfInput): Promise<void> {
  const { jsPDF } = await import('jspdf');
  const writer = new PdfWriter(jsPDF);
  const exportedAt = new Date().toLocaleString();
  const categoryLabel = input.analysis.documentCategory
    ? `${input.analysis.documentCategory} (${input.analysis.documentType})`
    : input.analysis.documentType;

  writer.drawHeader(
    `CareerPilot AI · Document Intelligence`,
    input.analysis.documentTitle || input.fileName,
    `${categoryLabel} · Source file: ${input.fileName} (${input.sizeLabel}) · Exported ${exportedAt}`
  );

  if (input.analysis.extractionNote) {
    writer.drawCalloutBox('Extraction Verification', input.analysis.extractionNote);
  }

  writer.drawSectionTitle('Executive Summary');
  writer.drawParagraph(input.analysis.executiveSummary);

  if (input.analysis.keyPoints.length > 0) {
    writer.drawSectionTitle('Key Points');
    writer.drawBulletList(input.analysis.keyPoints, true);
  }

  if (input.analysis.structuredData.length > 0) {
    writer.drawSectionTitle('Extracted Structured Data');
    writer.drawStructuredTable(input.analysis.structuredData);
  }

  if (input.analysis.recommendedNextActions && input.analysis.recommendedNextActions.length > 0) {
    writer.drawSectionTitle('Recommended Next Actions');
    writer.drawBulletList(input.analysis.recommendedNextActions, true);
  }

  if (input.analysis.risksAndCaveats.length > 0) {
    writer.drawSectionTitle('Ambiguities & Verification Caveats');
    writer.drawBulletList(input.analysis.risksAndCaveats, false);
  }

  if (
    input.analysis.missingOrUnverifiedDetails &&
    input.analysis.missingOrUnverifiedDetails.length > 0
  ) {
    writer.drawSectionTitle('Missing or Unverified Details');
    writer.drawBulletList(input.analysis.missingOrUnverifiedDetails, false);
  }

  if (input.qaHistory.length > 0) {
    writer.drawSectionTitle('Follow-Up Q&A');
    input.qaHistory.forEach((qa, idx) => {
      writer.drawCalloutBox(`Q${idx + 1}: ${qa.question}`, qa.answer);
    });
  }

  const slug = slugifyFileName(input.analysis.documentTitle || input.fileName) || 'document';
  writer.addFootersAndSave(`careerpilot-${slug}-analysis.pdf`);
}
