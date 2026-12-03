import { addMonths, format, subDays } from "date-fns";
import type { FinishLevel, ProjectInput } from "./api";

export type { FinishLevel };

// The backend's three finish levels (ProjectInput.finish_level).
export const finishLevels: { value: FinishLevel; label: string }[] = [
  { value: "economy", label: "Economy" },
  { value: "standard", label: "Standard" },
  { value: "premium", label: "Premium" },
];

// The backend takes 1 to 3 above-ground floors.
export const floorOptions = [
  { value: "1", label: "1" },
  { value: "2", label: "2" },
  { value: "3", label: "3" },
];

export const cities = ["Riyadh", "Jeddah", "Makkah", "Madinah", "Dammam", "Khobar", "Abha", "Tabuk"];

export type HouseDetails = {
  builtUpArea: string;
  plotArea: string;
  floors: string;
  city: string;
  buildMonths: string;
  startDate: Date | undefined;
  finishLevel: FinishLevel;
  roofAnnex: boolean;
  basement: boolean;
  other: string;
};

export const initialDetails: HouseDetails = {
  builtUpArea: "400",
  plotArea: "",
  floors: "2",
  city: "",
  buildMonths: "12",
  startDate: new Date(2026, 5, 1),
  finishLevel: "standard",
  roofAnnex: true,
  basement: false,
  other: "",
};

/** The backend's ProjectInput, or null while a needed field is empty. */
export function toProjectInput(details: HouseDetails): ProjectInput | null {
  const area = Number(details.builtUpArea);
  const plot = Number(details.plotArea);
  const months = Number(details.buildMonths);
  if (!area || !plot || !details.city) return null;
  return {
    built_up_area_m2: area,
    plot_area_m2: plot,
    floors: Number(details.floors) || 1,
    has_roof_annex: details.roofAnnex,
    has_basement: details.basement,
    finish_level: details.finishLevel,
    city: details.city,
    duration_months: months >= 1 && months <= 60 ? months : 12,
  };
}

export function handoverLabel(details: HouseDetails) {
  const months = Number(details.buildMonths) || 12;
  return details.startDate
    ? `end of ${format(subDays(addMonths(details.startDate, months), 1), "MMM yyyy")}`
    : "—";
}

export type DocumentImportance = "required" | "important" | "helpful";

export type DocumentState =
  | { status: "missing" }
  | { status: "processing"; fileName: string; progress: number }
  | { status: "uploaded"; fileName: string; size: string; aiNote?: string };

export type ProjectDocument = {
  id: string;
  name: string;
  importance: DocumentImportance;
  reason: string;
  state: DocumentState;
};

export const initialDocuments: ProjectDocument[] = [
  {
    id: "soil_investigation",
    name: "Soil investigation report",
    importance: "required",
    reason: "Foundation design depends on the bearing capacity.",
    state: {
      status: "uploaded",
      fileName: "soil-report.pdf",
      size: "4.2 MB",
      aiNote: "Bearing capacity found",
    },
  },
  {
    id: "electrical_load_schedule",
    name: "Electrical load schedule",
    importance: "required",
    reason: "The electrical scope can't be priced without it.",
    state: { status: "missing" },
  },
  {
    id: "structural_drawings",
    name: "Structural drawings",
    importance: "important",
    reason: "Concrete and steel quantities are checked against them.",
    state: {
      status: "uploaded",
      fileName: "structural-set.pdf",
      size: "18 MB",
      aiNote: "Concrete and steel quantities found",
    },
  },
  {
    id: "mep_drawings",
    name: "MEP drawings",
    importance: "important",
    reason: "Plumbing, electrical and AC routes come from them.",
    state: { status: "processing", fileName: "mep-drawings.pdf", progress: 60 },
  },
  {
    id: "window_door_specs",
    name: "Window & door specs",
    importance: "important",
    reason: "Without them, windows and doors are an allowance.",
    state: { status: "missing" },
  },
  {
    id: "finish_schedule",
    name: "Finish schedule",
    importance: "helpful",
    reason: "Sets tiling, paint and finish quantities.",
    state: { status: "missing" },
  },
];

export function digitsOnly(value: string) {
  return value.replace(/\D/g, "");
}

export function withThousands(digits: string) {
  return digits ? Number(digits).toLocaleString("en-US") : "";
}

export function formatFileSize(bytes: number) {
  const mb = bytes / (1024 * 1024);
  if (mb >= 10) return `${Math.round(mb)} MB`;
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function formatStartDate(date: Date) {
  return format(date, "d MMM yyyy");
}

export const requiredFields: { key: "city" | "plotArea"; label: string; targetId: string }[] = [
  { key: "city", label: "City", targetId: "f-city" },
  { key: "plotArea", label: "Plot area", targetId: "f-plot" },
];

export function filledDetailCount(details: HouseDetails) {
  const fields = [
    details.builtUpArea,
    details.plotArea,
    details.floors,
    details.city,
    details.buildMonths,
    details.startDate,
    details.finishLevel,
  ];
  return { filled: fields.filter(Boolean).length, total: fields.length };
}
