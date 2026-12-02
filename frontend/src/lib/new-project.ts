import { addMonths, format, subDays } from "date-fns";

export type FinishLevel = "standard" | "mid-to-high" | "high";

export const finishLevels: {
  value: FinishLevel;
  label: string;
  ratePerM2: number;
  buildMonths: number;
}[] = [
  { value: "standard", label: "Standard", ratePerM2: 230, buildMonths: 9 },
  { value: "mid-to-high", label: "Mid-to-high", ratePerM2: 265, buildMonths: 10 },
  { value: "high", label: "High", ratePerM2: 310, buildMonths: 11 },
];

export const floorOptions = [
  { value: "1", label: "1" },
  { value: "2", label: "2" },
  { value: "3", label: "3" },
  { value: "4+", label: "+", ariaLabel: "More than 3 floors" },
];

export const cities = ["Riyadh", "Jeddah", "Makkah", "Madinah", "Dammam", "Khobar", "Abha", "Tabuk"];

export const EXTERNAL_WORKS_SAR = 3_500;
export const DEFAULT_CONTINGENCY_PERCENT = 10;

export type HouseDetails = {
  builtUpArea: string;
  plotArea: string;
  floors: string;
  city: string;
  budget: string;
  startDate: Date | undefined;
  finishLevel: FinishLevel;
  customContingency: string;
  roofAnnex: boolean;
  basement: boolean;
  pool: boolean;
  other: string;
};

export const initialDetails: HouseDetails = {
  builtUpArea: "400",
  plotArea: "",
  floors: "2",
  city: "",
  budget: "120000",
  startDate: new Date(2026, 5, 1),
  finishLevel: "mid-to-high",
  customContingency: "",
  roofAnnex: false,
  basement: false,
  pool: false,
  other: "",
};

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

export function getFinishLevel(value: FinishLevel) {
  return finishLevels.find((level) => level.value === value) ?? finishLevels[0];
}

export function contingencyPercent(details: HouseDetails) {
  const custom = Number(details.customContingency);
  return details.customContingency && Number.isFinite(custom)
    ? custom
    : DEFAULT_CONTINGENCY_PERCENT;
}

export function earlyEstimate(details: HouseDetails) {
  const area = Number(details.builtUpArea) || 0;
  const level = getFinishLevel(details.finishLevel);
  const construction = area * level.ratePerM2;
  const subtotal = construction + EXTERNAL_WORKS_SAR;
  const percent = contingencyPercent(details);
  const contingency = Math.round((subtotal * percent) / 100);
  const total = subtotal + contingency;
  const budget = Number(details.budget) || 0;
  const handover = details.startDate
    ? `end of ${format(subDays(addMonths(details.startDate, level.buildMonths), 1), "MMM yyyy")}`
    : "—";

  return {
    area,
    rate: level.ratePerM2,
    construction,
    externalWorks: EXTERNAL_WORKS_SAR,
    contingencyPercent: percent,
    contingency,
    total,
    budget,
    buildMonths: level.buildMonths,
    handover,
  };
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
    details.budget,
    details.startDate,
    details.finishLevel,
    String(contingencyPercent(details)),
  ];
  return { filled: fields.filter(Boolean).length, total: fields.length };
}
