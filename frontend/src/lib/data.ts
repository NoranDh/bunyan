export type ProjectStatus = "collecting-info" | "active" | "done";

export type Project = {
  slug: string;
  name: string;
  initials: string;
  description: string;
  date: string;
  status: ProjectStatus;
  progress: number;
};

export const user = {
  firstName: "Eljazi",
  initial: "E",
};

export const projects: Project[] = [
  {
    slug: "courtyard-villa",
    name: "Courtyard Villa",
    initials: "CV",
    description: "Single-storey villa around a shaded courtyard",
    date: "4 Nov",
    status: "collecting-info",
    progress: 0,
  },
  {
    slug: "family-duplex",
    name: "Family Duplex",
    initials: "FD",
    description: "Two storeys, five bedrooms, roof terrace",
    date: "8 Nov",
    status: "active",
    progress: 62,
  },
  {
    slug: "garden-villa",
    name: "Garden Villa",
    initials: "GV",
    description: "Two storeys with a basement and rear garden",
    date: "7 Nov",
    status: "active",
    progress: 38,
  },
  {
    slug: "beach-house",
    name: "Beach House",
    initials: "BH",
    description: "Open-plan house with a pool",
    date: "20 Oct",
    status: "done",
    progress: 100,
  },
];

export const spending = {
  label: "Spent the past 2 months",
  amount: 798_400,
  period: "10 September – 9 November",
};

export type BudgetCategory = {
  name: string;
  detail: string;
  amount: number;
};

export const budgetCategories: BudgetCategory[] = [
  { name: "Structure", detail: "Foundations, columns and slabs", amount: 3_410_000 },
  { name: "Finishes", detail: "Flooring, joinery and paint", amount: 2_220_000 },
  { name: "MEP", detail: "Electrical, plumbing and AC", amount: 1_880_000 },
  { name: "Site & landscaping", detail: "Boundary walls, paving and planting", amount: 1_020_000 },
];

export type Stage = {
  name: string;
  description: string;
  swatch: string;
  statuses: ProjectStatus[];
};

export const stages: Stage[] = [
  {
    name: "Intake",
    description: "Brief and site details being collected",
    swatch: "bg-stage-intake",
    statuses: ["collecting-info"],
  },
  {
    name: "Planning",
    description: "Drawings, permits and budget",
    swatch: "bg-stage-planning",
    statuses: [],
  },
  {
    name: "In progress",
    description: "On site and being built",
    swatch: "bg-stage-in-progress",
    statuses: ["active"],
  },
  {
    name: "Handed over",
    description: "Keys handed to the client",
    swatch: "bg-stage-handed-over",
    statuses: ["done"],
  },
];

export const newProject = {
  name: "Al-Narjis Villa",
};

export function countProjects(statuses: ProjectStatus[]) {
  return projects.filter((project) => statuses.includes(project.status)).length;
}

export function budgetShare(category: BudgetCategory) {
  const total = budgetCategories.reduce((sum, item) => sum + item.amount, 0);
  return Math.round((category.amount / total) * 100);
}

export function formatSar(amount: number) {
  return amount.toLocaleString("en-US");
}

export function formatMillions(amount: number) {
  return `SAR ${(amount / 1_000_000).toFixed(2)}M`;
}
