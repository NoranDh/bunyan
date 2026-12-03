// GET /client-timeline → a one-to-two page PDF progress update for the homeowner
// ("Share client timeline"). Built from lib/client-timeline.ts, which leaves out costs,
// suppliers and internal notes.

import { readFile } from "node:fs/promises";
import path from "node:path";
import { PDFDocument, rgb, StandardFonts, type PDFFont, type PDFImage, type PDFPage } from "pdf-lib";
import { buildClientTimeline, type ClientTimeline, type PhaseStatus } from "@/lib/client-timeline";
import { loadCurrentProject } from "@/lib/project";

export const dynamic = "force-dynamic";

const hex = (h: string) =>
  rgb(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255);

const C = {
  teal: hex("#1D3336"),
  tealMid: hex("#477176"),
  tealSoft: hex("#DCE7E8"),
  track: hex("#E6EEEE"),
  ink: hex("#14262A"),
  muted: hex("#5F676A"),
  faint: hex("#8A8F92"),
  line: hex("#E0E8E8"),
  white: rgb(1, 1, 1),
  green: hex("#3E7A57"),
  greenBg: hex("#ECF4EF"),
  blue: hex("#3A6896"),
  blueBg: hex("#E1EAF3"),
  amber: hex("#8F6210"),
  amberBg: hex("#FAF3E3"),
  red: hex("#B4443A"),
};

const STATUS_COLORS: Record<PhaseStatus, { fg: ReturnType<typeof rgb>; bg: ReturnType<typeof rgb> }> = {
  Done: { fg: C.green, bg: C.greenBg },
  "In progress": { fg: C.blue, bg: C.blueBg },
  Upcoming: { fg: C.muted, bg: C.track },
};

const PAGE_W = 595.28; // A4
const PAGE_H = 841.89;
const M = 48; // margin
const CONTENT_W = PAGE_W - 2 * M;

class Writer {
  page!: PDFPage;
  y = 0;
  pages: PDFPage[] = [];

  constructor(
    readonly doc: PDFDocument,
    readonly regular: PDFFont,
    readonly bold: PDFFont,
    readonly footer: string
  ) {
    this.newPage();
  }

  newPage() {
    this.page = this.doc.addPage([PAGE_W, PAGE_H]);
    this.pages.push(this.page);
    this.y = PAGE_H - M;
  }

  /** Start a new page if the next block (height h) won't fit above the footer. */
  ensure(h: number) {
    if (this.y - h < M + 28) this.newPage();
  }

  /** Helvetica only covers Latin text; drop characters it can't draw (e.g. Arabic) instead of failing. */
  clean(text: string, font: PDFFont) {
    return [...text]
      .map((ch) => {
        try {
          font.encodeText(ch);
          return ch;
        } catch {
          return ch === "→" ? "-" : "";
        }
      })
      .join("");
  }

  text(text: string, x: number, y: number, size: number, opts: { bold?: boolean; color?: ReturnType<typeof rgb>; maxWidth?: number } = {}) {
    const font = opts.bold ? this.bold : this.regular;
    let t = this.clean(text, font);
    if (opts.maxWidth) {
      while (t.length > 1 && font.widthOfTextAtSize(t, size) > opts.maxWidth) t = t.slice(0, -2) + "…";
      t = this.clean(t, font);
    }
    this.page.drawText(t, { x, y, size, font, color: opts.color ?? C.ink });
    return font.widthOfTextAtSize(t, size);
  }

  width(text: string, size: number, bold = false) {
    const font = bold ? this.bold : this.regular;
    return font.widthOfTextAtSize(this.clean(text, font), size);
  }

  pill(label: string, x: number, yBase: number, fg: ReturnType<typeof rgb>, bg: ReturnType<typeof rgb>) {
    const w = this.width(label, 8, true) + 14;
    this.page.drawRectangle({ x, y: yBase - 4, width: w, height: 15, color: bg, borderColor: bg, borderWidth: 0 });
    this.text(label, x + 7, yBase, 8, { bold: true, color: fg });
    return w;
  }

  bar(x: number, yBase: number, w: number, pct: number, h = 6, fill = C.tealMid) {
    this.page.drawRectangle({ x, y: yBase, width: w, height: h, color: C.track });
    const filled = (Math.max(0, Math.min(100, pct)) / 100) * w;
    if (filled > 0) this.page.drawRectangle({ x, y: yBase, width: filled, height: h, color: fill });
  }

  /** A section heading, kept on the same page as at least `keepWith` points of what follows. */
  sectionTitle(title: string, keepWith = 40) {
    this.ensure(42 + keepWith);
    this.y -= 22;
    this.text(title, M, this.y, 13, { bold: true, color: C.teal });
    this.y -= 8;
    this.page.drawLine({ start: { x: M, y: this.y }, end: { x: PAGE_W - M, y: this.y }, thickness: 1, color: C.line });
    this.y -= 17;
  }

  finish() {
    this.pages.forEach((page, i) => {
      page.drawText(this.clean(this.footer, this.regular), { x: M, y: M - 18, size: 7.5, font: this.regular, color: C.faint });
      const label = `Page ${i + 1} of ${this.pages.length}`;
      page.drawText(label, {
        x: PAGE_W - M - this.regular.widthOfTextAtSize(label, 7.5),
        y: M - 18,
        size: 7.5,
        font: this.regular,
        color: C.faint,
      });
    });
  }
}

function drawHeader(w: Writer, data: ClientTimeline, logo: PDFImage | null) {
  const bandH = 86;
  w.page.drawRectangle({ x: 0, y: PAGE_H - bandH, width: PAGE_W, height: bandH, color: C.teal });
  const cy = PAGE_H - bandH / 2;
  w.page.drawCircle({ x: M + 20, y: cy, size: 20, color: C.tealMid, borderColor: C.white, borderWidth: 1, borderOpacity: 0.5 });
  if (logo) {
    const h = 20;
    const lw = (logo.width / logo.height) * h;
    w.page.drawImage(logo, { x: M + 20 - lw / 2, y: cy - h / 2, width: lw, height: h });
  }
  w.text("Bunyan", M + 50, cy - 6, 18, { bold: true, color: C.white });
  const title = "Progress update";
  w.text(title, PAGE_W - M - w.width(title, 16, true), cy + 2, 16, { bold: true, color: C.white });
  const asOf = `As of ${data.asOf}`;
  w.text(asOf, PAGE_W - M - w.width(asOf, 9.5), cy - 14, 9.5, { color: C.tealSoft });
  w.y = PAGE_H - bandH - 34;

  w.text(data.projectName, M, w.y, 20, { bold: true, maxWidth: CONTENT_W });
  w.y -= 17;
  w.text(data.location, M, w.y, 10, { color: C.muted, maxWidth: CONTENT_W });
}

function drawProgress(w: Writer, data: ClientTimeline) {
  w.y -= 30;
  const lead = "Your home is ";
  let x = M;
  x += w.text(lead, x, w.y, 16, { color: C.ink });
  x += w.text(`${data.progress}%`, x, w.y, 16, { bold: true, color: C.teal });
  w.text(" built", x, w.y, 16, { color: C.ink });

  w.y -= 22;
  w.bar(M, w.y, CONTENT_W, data.progress, 12);
  // planned-progress marker
  const px = M + (Math.min(100, data.plannedProgress) / 100) * CONTENT_W;
  w.page.drawLine({ start: { x: px, y: w.y - 4 }, end: { x: px, y: w.y + 16 }, thickness: 1.5, color: C.ink });
  w.y -= 16;
  const planLabel = `Planned by now: ${data.plannedProgress}%`;
  const lx = Math.min(Math.max(M, px - w.width(planLabel, 8.5) / 2), PAGE_W - M - w.width(planLabel, 8.5));
  w.text(planLabel, lx, w.y, 8.5, { color: C.muted });

  // handover boxes
  w.y -= 18;
  const boxH = 56;
  const gap = 14;
  const boxW = (CONTENT_W - gap) / 2;
  const top = w.y;
  const boxes: [string, string, string, ReturnType<typeof rgb>][] = [
    ["Planned handover", data.plannedHandover, "Original plan", C.muted],
    [
      "Expected handover",
      data.expectedHandover,
      data.slipDays > 0 ? `${data.slipDays} days later than planned` : data.slipDays < 0 ? `${-data.slipDays} days early` : "On plan",
      data.slipDays > 0 ? C.amber : C.green,
    ],
  ];
  boxes.forEach(([label, value, note, noteColor], i) => {
    const bx = M + i * (boxW + gap);
    w.page.drawRectangle({ x: bx, y: top - boxH, width: boxW, height: boxH, color: hex("#F2F6F6"), borderColor: C.line, borderWidth: 1 });
    w.text(label, bx + 14, top - 17, 8.5, { bold: true, color: C.muted });
    w.text(value, bx + 14, top - 36, 15, { bold: true, color: C.ink });
    w.text(note, bx + 14, top - 50, 8.5, { color: noteColor });
  });
  w.y = top - boxH;
}

function drawPhases(w: Writer, data: ClientTimeline) {
  w.sectionTitle("Progress by phase");
  for (const phase of data.phases) {
    w.ensure(30);
    w.text(phase.name, M, w.y, 10.5, { bold: true });
    w.text(phase.dates, M + 110, w.y, 9, { color: C.muted });
    const colors = STATUS_COLORS[phase.status];
    const pillW = w.width(phase.status, 8, true) + 14;
    w.pill(phase.status, PAGE_W - M - pillW, w.y, colors.fg, colors.bg);
    w.y -= 12;
    const pct = `${phase.progress}%`;
    w.bar(M, w.y, CONTENT_W - 40, phase.progress, 6, phase.status === "Done" ? C.green : C.tealMid);
    w.text(pct, PAGE_W - M - w.width(pct, 9, true), w.y - 1, 9, { bold: true, color: C.ink });
    w.y -= 18;
  }
}

function drawMilestones(w: Writer, data: ClientTimeline) {
  if (!data.milestones.length) return;
  w.sectionTitle("Milestones");
  for (const m of data.milestones) {
    w.ensure(20);
    const cx = M + 5;
    const cy = w.y + 3.5;
    if (m.done) {
      w.page.drawCircle({ x: cx, y: cy, size: 5, color: C.green });
    } else {
      w.page.drawCircle({ x: cx, y: cy, size: 5, borderColor: C.faint, borderWidth: 1.2 });
    }
    w.text(m.name, M + 18, w.y, 10.5, { bold: m.done === false, color: C.ink, maxWidth: CONTENT_W - 250 });
    let x = PAGE_W - M - 110;
    if (m.inspection) w.pill("Engineer inspection", x - 100, w.y, C.amber, C.amberBg);
    w.text(m.date, x, w.y, 10, { color: C.ink });
    x = PAGE_W - M - w.width(m.done ? "Done" : "Planned", 8.5);
    w.text(m.done ? "Done" : "Planned", x, w.y, 8.5, { color: m.done ? C.green : C.muted });
    w.y -= 19;
  }
}

function drawComingUp(w: Writer, data: ClientTimeline) {
  w.sectionTitle("Coming up in the next few weeks", Math.min(3, Math.max(1, data.comingUp.length)) * 17);
  if (!data.comingUp.length) {
    w.text("Nothing scheduled to start in the next 30 days.", M, w.y, 10, { color: C.muted });
    w.y -= 18;
    return;
  }
  for (const item of data.comingUp) {
    w.ensure(18);
    w.text(item.when, M, w.y, 10, { bold: true, color: C.teal });
    w.text(item.name, M + 64, w.y, 10, { maxWidth: CONTENT_W - 64 - 130 });
    const note = item.note;
    w.text(note, PAGE_W - M - w.width(note, 8.5), w.y, 8.5, { color: C.muted });
    w.y -= 17;
  }
}

async function loadLogo(doc: PDFDocument) {
  try {
    const bytes = await readFile(path.join(process.cwd(), "public", "bunyan", "logo-mark.png"));
    return await doc.embedPng(bytes);
  } catch {
    return null;
  }
}

function safeFileName(name: string) {
  return name.replace(/[\\/:*?"<>|]+/g, "").replace(/\s+/g, " ").trim();
}

export async function GET() {
  const result = await loadCurrentProject();
  if (!result.ok) {
    return new Response(`Couldn't create the progress update: ${result.message}`, {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const data = buildClientTimeline(result.bundle);
  const doc = await PDFDocument.create();
  doc.setTitle(`${data.projectName} · Progress update · ${data.asOf}`);
  doc.setAuthor("Bunyan");
  doc.setSubject("Construction progress update for the homeowner");
  doc.setCreator("Bunyan");

  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const w = new Writer(
    doc,
    regular,
    bold,
    `Prepared with Bunyan on ${data.asOf}. Dates are estimates and may change; they require review by a licensed engineering office.`
  );

  drawHeader(w, data, await loadLogo(doc));
  drawProgress(w, data);
  drawPhases(w, data);
  drawMilestones(w, data);
  drawComingUp(w, data);
  w.finish();

  const bytes = await doc.save();
  const fileName = safeFileName(`${data.projectName} - progress update - ${data.asOf}.pdf`);
  return new Response(bytes as BodyInit, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="progress-update.pdf"; filename*=UTF-8''${encodeURIComponent(fileName)}`,
      "Cache-Control": "no-store",
    },
  });
}
