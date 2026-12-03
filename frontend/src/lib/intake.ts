export type MissingInfoSeverity = "blocker" | "high" | "medium";

export type MissingInfo = {
  item: string;
  item_ar: string;
  why_it_matters: string;
  severity: MissingInfoSeverity;
};

export type IntakeEstimate = {
  subtotal_excl_vat_sar: number;
  vat_pct: number;
  vat_sar: number;
  total_incl_vat_sar: number;
  budget_fit?: {
    budget_incl_vat_sar: number;
    difference_sar: number;
    status: "under" | "over" | string;
  } | null;
  disclaimer: string;
};

export type IntakeResult = {
  source: string;
  extracted: Record<string, unknown>;
  missing_fields: string[];
  assumed_defaults: string[];
  missing_info: MissingInfo[];
  estimate: IntakeEstimate | null;
  note: string | null;
};

export const MAX_SPEC_PDF_BYTES = 10 * 1024 * 1024;

export async function postIntake(text: string, specPdf?: File | null): Promise<IntakeResult> {
  const body = new FormData();
  if (text) body.append("text", text);
  if (specPdf) body.append("spec_pdf", specPdf);

  const response = await fetch("/api/intake", { method: "POST", body });
  if (!response.ok) {
    let detail =
      response.status >= 500
        ? "I couldn't reach Bunyan's assistant. Check that the backend is running, then try again."
        : `The assistant couldn't read that (${response.status}). Try rephrasing.`;
    try {
      const data = await response.json();
      if (typeof data?.detail === "string") detail = data.detail;
    } catch {}
    throw new Error(detail);
  }
  return response.json();
}

const fieldLabels: Record<string, { label: string; format?: (value: unknown) => string }> = {
  built_up_area_m2: { label: "Built-up area", format: (v) => `${formatNumber(v)} m²` },
  plot_area_m2: { label: "Plot area", format: (v) => `${formatNumber(v)} m²` },
  floors: { label: "Floors" },
  has_roof_annex: { label: "Roof annex", format: yesNo },
  has_basement: { label: "Basement", format: yesNo },
  has_pool: { label: "Pool", format: yesNo },
  finish_level: { label: "Finish level", format: (v) => humanize(String(v)) },
  city: { label: "City" },
  budget_incl_vat_sar: { label: "Budget", format: (v) => `${formatNumber(v)} SAR incl. VAT` },
};

export function describeExtracted(extracted: Record<string, unknown>) {
  return Object.entries(extracted)
    .filter(([, value]) => value !== null && value !== undefined && !(Array.isArray(value) && !value.length))
    .map(([key, value]) => {
      const field = fieldLabels[key];
      const text = Array.isArray(value)
        ? value.map((v) => humanize(String(v))).join(", ")
        : field?.format
          ? field.format(value)
          : String(value);
      return { key, label: field?.label ?? humanize(key), value: text };
    });
}

const itemLabels: Record<string, string> = {
  soil_investigation: "Soil investigation report",
  electrical_load_schedule: "Electrical load schedule",
  window_door_specs: "Window & door specs",
  structural_drawings: "Structural drawings",
  mep_drawings: "MEP drawings",
  building_permit_status: "Building permit",
  finish_schedule: "Finish schedule",
};

export function fieldLabel(key: string) {
  return fieldLabels[key]?.label ?? itemLabels[key] ?? humanize(key);
}

export function describeAssumption(assumption: string) {
  const [key, raw] = assumption.split("=").map((part) => part.trim());
  if (!raw) return humanize(assumption);
  const value = raw === "true" ? "Yes" : raw === "false" ? "No" : raw;
  return `${fieldLabel(key)}: ${value}`;
}

export function humanize(value: string) {
  const text = value.replace(/_/g, " ").trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function formatNumber(value: unknown) {
  return typeof value === "number" ? value.toLocaleString("en-US") : String(value);
}

function yesNo(value: unknown) {
  return value ? "Yes" : "No";
}
