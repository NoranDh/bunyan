export type ProjectStatus = "collecting-info" | "planning" | "active" | "done";

export type Project = {
  id: string;
  name: string;
  initials: string;
  description: string;
  date: string;
  status: ProjectStatus;
  progress: number;
  href: string;
};

export const user = {
  firstName: "Eljazi",
  initial: "E",
};

export type BudgetCategory = {
  name: string;
  detail: string;
  amount: number;
};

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
    statuses: ["planning"],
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

export function countProjects(projects: Project[], statuses: ProjectStatus[]) {
  return projects.filter((project) => statuses.includes(project.status)).length;
}

export function budgetShare(categories: BudgetCategory[], category: BudgetCategory) {
  const total = categories.reduce((sum, item) => sum + item.amount, 0);
  return total ? Math.round((category.amount / total) * 100) : 0;
}

export function formatSar(amount: number) {
  return amount.toLocaleString("en-US");
}

export function formatMillions(amount: number) {
  return `SAR ${(amount / 1_000_000).toFixed(2)}M`;
}
