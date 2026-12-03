import type { ChangeType, Commitment, Payment } from "./api";
import {
  displayName,
  formatDay,
  formatDayShort,
  taskProgress,
  WORK_PACKAGE_PHASE,
  type ProjectBundle,
} from "./project";

export type ComingUpStatus = "overdue" | "at-risk" | "to-order" | "on-track";

export type ComingUpItem = {
  when: string;
  title: string;
  detail: string;
  status: ComingUpStatus;
  href: string;
};

export type PhaseView = {
  name: string;
  /** Work-package budget (excl. VAT). */
  planned: number;
  /** Value of work done: budget × % complete. */
  spent: number;
  progress: number;
};

/** Money figures from the backend's control engine (all SAR, excl. VAT). */
export type MoneyView = {
  budget: number;
  workPackages: number;
  approvedChanges: number;
  riskForecast: number;
  forecastFinal: number;
  /** budget − forecast; positive = under budget. */
  vsBudget: number;
  paid: number;
  committed: number;
  remaining: number;
  contingencyStart: number;
  contingencyLeft: number;
};

export type ChangeView = {
  id: string;
  month: number;
  type: ChangeType;
  title: string;
  cost: number;
  days: number;
  approvedBy: "engineer" | "owner" | null;
  forecast: boolean;
  taskName: string | null;
  /** Contingency left after this change, from the backend's ledger (null when it has no cost). */
  contingencyAfter: number | null;
};

export type DashboardView = {
  projectId: string;
  projectName: string;
  status: string;
  lastUpdated: string;
  budgetStatus: "proposed" | "accepted";
  proposedBudget: number;
  budget: number;
  spent: number;
  forecast: { handover: string; planned: string; slipDays: number };
  phases: PhaseView[];
  overallProgress: number;
  comingUp: ComingUpItem[];
  delays: { label: string; amount: string }[];
  money: MoneyView;
  payments: Payment[];
  commitments: Commitment[];
  changes: ChangeView[];
  /** Tasks a change can affect (for the Log a change form). */
  taskOptions: { id: string; name: string }[];
  /** The project month at the status date; new payments and changes default to it. */
  month: number;
};

/** Month number (0 = pre-construction) that a project day falls in. */
export function monthOfDay(day: number) {
  return Math.max(0, Math.floor((day - 1) / (365.25 / 12)));
}

/** Tasks and orders this many days past the status date show under Coming up. */
export const LOOKAHEAD_DAYS = 30;
const AT_RISK_MARGIN = 15; // percentage points behind a straight-line plan

export function buildDashboardView({ record, schedule, dashboard }: ProjectBundle): DashboardView {
  const today = dashboard.status_day;
  const tasks = schedule.tasks.filter((t) => t.type === "task");

  const wpBudget = new Map(record.estimate.work_packages.map((wp) => [wp.id, wp.budget_sar]));
  const phases = dashboard.work_package_progress.map((wp) => {
    const planned = wpBudget.get(wp.id) ?? 0;
    return {
      name: WORK_PACKAGE_PHASE[wp.id] ?? wp.name,
      planned,
      spent: Math.round((planned * wp.percent_complete) / 100),
      progress: Math.round(wp.percent_complete),
    };
  });

  // Coming up: overdue and running tasks, tasks starting soon, and orders for packages about to start.
  const overdue: (ComingUpItem & { sort: number })[] = [];
  const upcoming: (ComingUpItem & { sort: number })[] = [];
  for (const task of tasks) {
    const pct = Math.round(taskProgress({ record, schedule }, task.id));
    if (pct >= 100) continue;
    if (task.end_day < today) {
      overdue.push({
        when: "Now",
        title: task.name,
        detail: `was due ${formatDayShort(task.end_day)} · ${pct}%`,
        status: "overdue",
        href: "/schedule",
        sort: task.end_day,
      });
    } else if (task.start_day <= today) {
      const expected = ((today - task.start_day) / Math.max(1, task.end_day - task.start_day)) * 100;
      upcoming.push({
        when: formatDayShort(task.end_day),
        title: task.name,
        detail: `due · ${pct}% done`,
        status: pct < expected - AT_RISK_MARGIN ? "at-risk" : "on-track",
        href: "/schedule",
        sort: task.end_day,
      });
    } else if (task.start_day <= today + LOOKAHEAD_DAYS) {
      upcoming.push({
        when: formatDayShort(task.start_day),
        title: task.name,
        detail: "starts",
        status: "on-track",
        href: "/schedule",
        sort: task.start_day,
      });
    }
  }
  for (const wp of dashboard.work_package_progress) {
    if (wp.percent_complete > 0) continue;
    const first = Math.min(...tasks.filter((t) => t.work_package_id === wp.id).map((t) => t.start_day));
    if (!Number.isFinite(first) || first < today || first > today + LOOKAHEAD_DAYS) continue;
    upcoming.push({
      when: formatDayShort(first),
      title: `Order ${(WORK_PACKAGE_PHASE[wp.id] ?? wp.name).toLowerCase()} materials`,
      detail: `before ${wp.name.toLowerCase()} start`,
      status: "to-order",
      href: "/procurement",
      sort: first - 0.5,
    });
  }
  const comingUp = [
    ...overdue.sort((a, b) => a.sort - b.sort),
    ...upcoming.sort((a, b) => a.sort - b.sort),
  ]
    .slice(0, 6)
    .map(({ when, title, detail, status, href }) => ({ when, title, detail, status, href }));

  const delays = [
    ...overdue.map((item) => ({
      label: `${item.title} · overdue`,
      amount: `${today - item.sort} days`,
    })),
    ...dashboard.change_log
      .filter((change) => !change.forecast && change.days > 0)
      .map((change) => ({ label: change.title, amount: `+${change.days} days` })),
    ...(dashboard.handover_slip_days > 0
      ? [{ label: "Handover forecast slipped", amount: `+${dashboard.handover_slip_days} days` }]
      : []),
  ];

  // Change log. The backend's contingency ledger lists every change with a cost, in month
  // order, so walking the changes in that same order pairs each one with its balance.
  const names = new Map(schedule.tasks.map((t) => [t.id, t.name]));
  const ledger = [...dashboard.contingency_ledger];
  const after = new Map<string, number>();
  for (const change of [...dashboard.change_log].sort((a, b) => a.month - b.month)) {
    if (change.cost_sar > 0) {
      const entry = ledger.shift();
      if (entry) after.set(change.id, entry.balance_after_sar);
    }
  }
  const changes: ChangeView[] = dashboard.change_log
    .map((c) => ({
      id: c.id,
      month: c.month,
      type: c.type,
      title: c.title,
      cost: c.cost_sar,
      days: c.days,
      approvedBy: c.approved_by,
      forecast: c.forecast,
      taskName: c.affects_task_id ? (names.get(c.affects_task_id) ?? c.affects_task_id) : null,
      contingencyAfter: after.get(c.id) ?? null,
    }))
    .reverse();

  const overallProgress = Math.round(dashboard.actual_progress_pct);
  const accepted = record.budget.status === "accepted";

  return {
    projectId: record.id,
    projectName: displayName(record.name),
    status: !accepted ? "Planning" : overallProgress >= 100 ? "Handed over" : "In progress",
    lastUpdated: formatDayShort(today).toUpperCase(),
    budgetStatus: record.budget.status,
    proposedBudget: record.budget.proposed_budget_sar,
    budget: dashboard.budget_excl_vat_sar,
    spent: dashboard.paid_sar,
    forecast: {
      handover: formatDay(dashboard.forecast_handover_day),
      planned: formatDayShort(dashboard.baseline_handover_day),
      slipDays: dashboard.handover_slip_days,
    },
    phases,
    overallProgress,
    comingUp,
    delays,
    money: {
      budget: dashboard.budget_excl_vat_sar,
      workPackages: dashboard.work_packages_baseline_sar,
      approvedChanges: dashboard.approved_changes_sar,
      riskForecast: dashboard.risk_forecast_sar,
      forecastFinal: dashboard.forecast_final_cost_sar,
      vsBudget: dashboard.forecast_vs_budget_sar,
      paid: dashboard.paid_sar,
      committed: dashboard.committed_unpaid_sar,
      remaining: dashboard.remaining_uncommitted_sar,
      contingencyStart: dashboard.contingency_start_sar,
      contingencyLeft: dashboard.contingency_left_sar,
    },
    payments: [...(record.payments ?? [])].reverse(),
    commitments: [...(record.commitments ?? [])].reverse(),
    changes,
    taskOptions: schedule.tasks
      .filter((t) => t.type !== "milestone")
      .map((t) => ({ id: t.id, name: t.name })),
    month: monthOfDay(today),
  };
}

/** A y-axis that fits the largest bar: four equal steps of a round number. */
export function chartScale(phases: PhaseView[]) {
  const top = Math.max(1, ...phases.map((p) => Math.max(p.planned, p.spent)));
  const magnitude = 10 ** Math.floor(Math.log10(top / 4));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * magnitude).find((s) => s * 4 >= top) ?? magnitude * 10;
  return { max: step * 4, ticks: [0, step, step * 2, step * 3, step * 4] };
}

export function formatTick(value: number) {
  if (value === 0) return "0";
  if (value >= 1_000_000) return `${+(value / 1_000_000).toFixed(2)}M`;
  return `${+(value / 1000).toFixed(1)}K`;
}
