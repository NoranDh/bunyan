// GET /procurement/export → the open project's materials list (bill of materials) as an .xlsx file.
// Every amount comes from the backend estimate (engine output); nothing is recalculated here
// except subtotals of those amounts and the 15% VAT line, which is shown separately.

import ExcelJS from "exceljs";
import { displayName, formatDay, loadCurrentProject, WORK_PACKAGE_PHASE } from "@/lib/project";
import type { BomLine } from "@/lib/api";

export const dynamic = "force-dynamic";

const PHASE_ORDER = ["Site", "Structure", "MEP", "Finishes", "External", "Other"];

const CATEGORY_LABEL: Record<string, string> = {
  civil_structural: "Concrete, steel & blocks",
  architectural: "Finishes",
  plumbing_drainage: "Plumbing",
  hvac: "HVAC",
  electrical: "Electrical",
  external_works: "External",
};

const TEAL = "FF1D3336";
const TEAL_LIGHT = "FFDCE7E8";
const SAR = '#,##0" SAR"';

function mainPackage(line: BomLine) {
  return Object.entries(line.work_package_split).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "";
}

/** A file name Windows and macOS both accept. */
function safeFileName(name: string) {
  return name.replace(/[\\/:*?"<>|]+/g, "").replace(/\s+/g, " ").trim();
}

export async function GET() {
  const result = await loadCurrentProject();
  if (!result.ok) {
    return new Response(`Couldn't export the materials list: ${result.message}`, {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const { record, schedule, dashboard } = result.bundle;
  const { estimate } = record;
  const name = displayName(record.name);
  const statusDate = formatDay(dashboard.status_day);

  const firstTask = new Map<string, string>();
  for (const t of [...schedule.tasks].sort((a, b) => a.start_day - b.start_day)) {
    if (t.type === "task" && t.work_package_id && !firstTask.has(t.work_package_id)) {
      firstTask.set(t.work_package_id, t.name);
    }
  }
  const progress = new Map(dashboard.work_package_progress.map((wp) => [wp.id, wp.percent_complete]));
  const statusOf = (wp: string) => {
    const pct = progress.get(wp) ?? 0;
    return pct >= 100 ? "Delivered" : pct > 0 ? "Ordered" : "To order";
  };

  const groups = new Map<string, BomLine[]>();
  for (const line of estimate.bom_lines) {
    const phase = WORK_PACKAGE_PHASE[mainPackage(line)] ?? "Other";
    groups.set(phase, [...(groups.get(phase) ?? []), line]);
  }

  const book = new ExcelJS.Workbook();
  book.creator = "Bunyan";
  book.created = new Date();
  const sheet = book.addWorksheet("Materials", {
    views: [{ state: "frozen", ySplit: 5 }],
    pageSetup: { orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
  });

  sheet.columns = [
    { key: "item", width: 42 },
    { key: "category", width: 24 },
    { key: "task", width: 30 },
    { key: "unit", width: 8 },
    { key: "qty", width: 11 },
    { key: "rate", width: 16 },
    { key: "total", width: 18 },
    { key: "status", width: 12 },
    { key: "source", width: 12 },
  ];

  // Title block
  sheet.mergeCells("A1:I1");
  sheet.getCell("A1").value = `Materials list · ${name}`;
  sheet.getCell("A1").font = { bold: true, size: 16, color: { argb: TEAL } };
  sheet.mergeCells("A2:I2");
  sheet.getCell("A2").value =
    `${record.input.city} · ${record.input.built_up_area_m2} m² built-up area · ${record.input.finish_level} finish · status date ${statusDate}`;
  sheet.getCell("A2").font = { color: { argb: "FF5F676A" } };
  sheet.mergeCells("A3:I3");
  sheet.getCell("A3").value = estimate.disclaimer || "Estimate — requires review by a licensed engineering office.";
  sheet.getCell("A3").font = { italic: true, size: 9, color: { argb: "FF8A8F92" } };

  const header = sheet.getRow(5);
  header.values = [
    "Item & specification",
    "Category",
    "Linked task",
    "Unit",
    "Qty",
    "Unit price (SAR, excl. VAT)",
    "Line total (SAR, excl. VAT)",
    "Status",
    "Price",
  ];
  header.font = { bold: true, color: { argb: "FFFFFFFF" } };
  header.alignment = { vertical: "middle", wrapText: true };
  header.height = 30;
  header.eachCell((cell) => {
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: TEAL } };
  });

  const subtotalRows: number[] = [];
  for (const phase of PHASE_ORDER) {
    const lines = groups.get(phase);
    if (!lines?.length) continue;

    const title = sheet.addRow([phase]);
    title.font = { bold: true, color: { argb: TEAL } };
    for (let c = 1; c <= 9; c++) {
      title.getCell(c).fill = { type: "pattern", pattern: "solid", fgColor: { argb: TEAL_LIGHT } };
    }

    const first = sheet.rowCount + 1;
    for (const line of lines) {
      const wp = mainPackage(line);
      const row = sheet.addRow({
        item: line.item,
        category: CATEGORY_LABEL[line.category] ?? line.category,
        task: firstTask.get(wp) ?? "—",
        unit: line.unit,
        qty: line.qty,
        rate: line.rate_sar,
        total: line.amount_sar,
        status: statusOf(wp),
        source: line.rate_overridden ? "Edited" : "Estimate",
      });
      row.getCell("rate").numFmt = SAR;
      row.getCell("total").numFmt = SAR;
      row.getCell("qty").numFmt = "#,##0.##";
    }
    const last = sheet.rowCount;

    const sub = sheet.addRow({
      item: `${phase} subtotal`,
      total: { formula: `SUM(G${first}:G${last})`, result: lines.reduce((s, l) => s + l.amount_sar, 0) },
    });
    sub.font = { bold: true };
    sub.getCell("total").numFmt = SAR;
    sub.getCell("total").border = { top: { style: "thin", color: { argb: "FFBDBDB9" } } };
    subtotalRows.push(sub.number);
    sheet.addRow([]);
  }

  // Totals. Materials total is the engine's figure; VAT is shown on its own line.
  const materials = estimate.bom_lines.reduce((s, l) => s + l.amount_sar, 0);
  // The engine gives the VAT rate as a fraction (0.15).
  const vatRate = estimate.vat_pct > 1 ? estimate.vat_pct / 100 : estimate.vat_pct;
  const vat = Math.round(materials * vatRate);
  const totalRow = sheet.addRow({
    item: "Materials total (excl. VAT)",
    total: { formula: subtotalRows.map((r) => `G${r}`).join("+") || "0", result: materials },
  });
  const vatRow = sheet.addRow({
    item: `VAT ${Math.round(vatRate * 100)}%`,
    total: { formula: `ROUND(G${totalRow.number}*${vatRate},0)`, result: vat },
  });
  const grandRow = sheet.addRow({
    item: "Materials total (incl. VAT)",
    total: { formula: `G${totalRow.number}+G${vatRow.number}`, result: materials + vat },
  });
  for (const row of [totalRow, vatRow, grandRow]) {
    row.font = { bold: row !== vatRow };
    row.getCell("total").numFmt = SAR;
  }
  grandRow.getCell("item").font = { bold: true, color: { argb: TEAL } };
  grandRow.getCell("total").font = { bold: true, color: { argb: TEAL } };
  grandRow.getCell("total").border = { top: { style: "double", color: { argb: TEAL } } };

  sheet.addRow([]);
  const note = sheet.addRow([
    "Quantities and prices are from Bunyan's estimate engine. Status follows each work package's progress on the status date.",
  ]);
  note.font = { italic: true, size: 9, color: { argb: "FF8A8F92" } };

  const buffer = await book.xlsx.writeBuffer();
  const fileName = safeFileName(`${name} - materials - ${statusDate}.xlsx`);
  return new Response(buffer as ArrayBuffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="materials.xlsx"; filename*=UTF-8''${encodeURIComponent(fileName)}`,
      "Cache-Control": "no-store",
    },
  });
}
