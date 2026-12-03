import { api, type Dashboard, type ProjectRecord } from "./api";
import { formatMillions, type BudgetCategory, type Project, type ProjectStatus } from "./data";
import { displayName, initials, listProjects, WORK_PACKAGE_PHASE } from "./project";

export type HomeData = {
  projects: Project[];
  paidSar: number;
  budgetCategories: BudgetCategory[];
  /** A project waiting for the owner to accept its proposed budget. */
  needsDecision: { name: string; href: string; proposedBudgetSar: number } | null;
};

function statusOf(record: ProjectRecord, dashboard: Dashboard): ProjectStatus {
  if (record.budget.status === "proposed") return "planning";
  return dashboard.actual_progress_pct >= 100 ? "done" : "active";
}

export async function loadHome(): Promise<HomeData> {
  const summaries = await listProjects();
  const loaded = await Promise.all(
    summaries.map(async (summary) => {
      const path = `/projects/${encodeURIComponent(summary.id)}`;
      const [record, dashboard] = await Promise.all([
        api<ProjectRecord>(path),
        api<Dashboard>(`${path}/dashboard`),
      ]);
      return { record, dashboard };
    })
  );

  const projects: Project[] = loaded.map(({ record, dashboard }) => {
    const { floors, built_up_area_m2, city } = record.input;
    return {
      id: record.id,
      name: displayName(record.name),
      initials: initials(record.name),
      description: `${floors} ${floors === 1 ? "floor" : "floors"} · ${built_up_area_m2.toLocaleString("en-US")} m² · ${city}`,
      date: formatMillions(record.estimate.total_incl_vat_sar),
      status: statusOf(record, dashboard),
      progress: Math.round(dashboard.actual_progress_pct),
      href: `/projects/${encodeURIComponent(record.id)}/open`,
    };
  });

  // Work-package budgets of every project, grouped by phase.
  const byPhase = new Map<string, BudgetCategory>();
  for (const { record } of loaded) {
    for (const wp of record.estimate.work_packages) {
      const name = WORK_PACKAGE_PHASE[wp.id] ?? wp.name;
      const entry = byPhase.get(name) ?? { name, detail: `Months ${wp.months.replace("-", "–")}`, amount: 0 };
      entry.amount += wp.budget_sar;
      byPhase.set(name, entry);
    }
  }

  const waiting = loaded.find(({ record }) => record.budget.status === "proposed");

  return {
    projects,
    paidSar: loaded.reduce((sum, { dashboard }) => sum + dashboard.paid_sar, 0),
    budgetCategories: [...byPhase.values()],
    needsDecision: waiting
      ? {
          name: displayName(waiting.record.name),
          href: `/projects/${encodeURIComponent(waiting.record.id)}/open`,
          proposedBudgetSar: waiting.record.budget.proposed_budget_sar,
        }
      : null,
  };
}
