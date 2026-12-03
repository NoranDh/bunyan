// Turns the backend's project, schedule and estimate into the row formats the
// To-do, Procurement and Schedule pages (components/bunyan) already render.

import type { BomLine, ScheduleTask } from "./api";
import { formatSar } from "./data";
import {
  dayToDate,
  displayName,
  formatDay,
  formatDayShort,
  PHASE_LABEL,
  PROJECT_START_UTC,
  taskProgress,
  WORK_PACKAGE_PHASE,
  type ProjectBundle,
} from "./project";

const PHASES = ["pre", "site", "structure", "mep", "finishes", "external"] as const;

const TYPE_LABEL: Record<ScheduleTask["type"], string> = {
  task: "Task",
  milestone: "Milestone",
  hold_point: "Hold point",
};

const CATEGORY_LABEL: Record<string, string> = {
  civil_structural: "Concrete, steel & blocks",
  architectural: "Finishes",
  plumbing_drainage: "Plumbing",
  hvac: "HVAC",
  electrical: "Electrical",
  external_works: "External",
};

/** Assumed supplier lead time for the long-lead list (not in the backend data). */
const LEAD_DAYS = 42;

function projectLine({ record }: ProjectBundle) {
  const name = displayName(record.name);
  return name.includes(record.input.city) ? name : `${name} · ${record.input.city}`;
}

function mainPackage(line: BomLine) {
  return Object.entries(line.work_package_split).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "";
}

function packageProgress(bundle: ProjectBundle) {
  return new Map(bundle.dashboard.work_package_progress.map((wp) => [wp.id, wp.percent_complete]));
}

function firstTaskOf(bundle: ProjectBundle, wpId: string) {
  return bundle.schedule.tasks
    .filter((t) => t.work_package_id === wpId && t.type === "task")
    .sort((a, b) => a.start_day - b.start_day)[0];
}

// ---------------------------------------------------------------- Schedule

export function scheduleLive(bundle: ProjectBundle) {
  const { record, schedule, dashboard } = bundle;
  const tasks = schedule.tasks.filter((t) => t.type !== "milestone");
  const rows = tasks.map((t) => {
    const slipped = t.baseline_start_day !== t.start_day || t.baseline_end_day !== t.end_day;
    return [
      t.name,
      PHASES.indexOf(t.phase),
      t.start_day,
      Math.max(t.start_day, t.end_day - 1),
      Math.round(taskProgress(bundle, t.id)),
      t.is_hold_point ? "ENG" : t.phase === "pre" ? "OWN" : "CTR",
      t.is_critical ? 1 : 0,
      slipped ? t.baseline_start_day : undefined,
      slipped ? Math.max(t.baseline_start_day, t.baseline_end_day - 1) : undefined,
      t.id, // used to save progress from the % pill
    ];
  });
  const names = new Map(tasks.map((t) => [t.id, t.name]));
  const chain = schedule.critical_path.map((id) => names.get(id)).filter(Boolean);
  const span = Math.max(schedule.forecast_handover_day, schedule.baseline_handover_day) + 14;
  const baselineMonths = Math.round(schedule.baseline_handover_day / 30.4);

  return {
    projectId: record.id,
    projectName: displayName(record.name),
    projectLine: projectLine(bundle),
    start: PROJECT_START_UTC,
    span,
    today: dashboard.status_day,
    todayLabel: formatDay(dashboard.status_day),
    tasks: rows,
    chain,
    kpis: {
      planned: formatDay(schedule.baseline_handover_day),
      plannedChip: `${baselineMonths} months`,
      forecast: formatDay(schedule.forecast_handover_day),
      forecastChip: schedule.slip_days > 0 ? `+${schedule.slip_days} days` : "On plan",
      forecastLate: schedule.slip_days > 0,
      overall: `${Math.round(dashboard.actual_progress_pct)}%`,
      overallChip: `plan: ${Math.round(dashboard.planned_progress_pct)}%`,
    },
  };
}

// ---------------------------------------------------------------- To-do

export function todoLive(bundle: ProjectBundle) {
  const { record, schedule } = bundle;
  const names = new Map(schedule.tasks.map((t) => [t.id, t.name]));
  const wpBudget = new Map(record.estimate.work_packages.map((wp) => [wp.id, wp.budget_sar]));
  const bomCount = new Map<string, number>();
  for (const line of record.estimate.bom_lines) {
    const wp = mainPackage(line);
    bomCount.set(wp, (bomCount.get(wp) ?? 0) + 1);
  }
  const grandTotal = record.estimate.work_packages_total_sar + record.estimate.allowances_total_sar;

  const data = PHASES.map((phase) => {
    const tasks = schedule.tasks.filter((t) => t.phase === phase && t.type !== "milestone");
    const wpId = tasks.find((t) => t.work_package_id)?.work_package_id ?? null;
    const budget = wpId ? (wpBudget.get(wpId) ?? 0) : record.estimate.allowances_total_sar;
    const share = grandTotal ? Math.round((budget / grandTotal) * 100) : 0;
    return [
      PHASE_LABEL[phase],
      share,
      tasks.map((t) => [
        t.name,
        TYPE_LABEL[t.type],
        t.depends_on.map((id) => names.get(id) ?? id),
        t.work_package_id ? (bomCount.get(t.work_package_id) ?? 0) : 0,
        "Baseline plan",
        `${t.duration_days} days · ${formatDay(t.start_day)} → ${formatDay(t.end_day)}${t.is_critical ? " · on the critical path" : ""}${t.is_hold_point ? " · engineer sign-off needed" : ""}`,
        t.is_hold_point,
        // Work package: Procurement highlights its materials when the count chip is clicked.
        t.work_package_id,
      ]),
    ];
  }).filter(([, , tasks]) => (tasks as unknown[]).length);

  const input = record.input;
  const count = data.reduce((sum, [, , tasks]) => sum + (tasks as unknown[]).length, 0);
  return {
    projectId: record.id,
    budgetStatus: record.budget.status,
    projectName: displayName(record.name),
    projectLine: projectLine(bundle),
    sourceLabel: "From the baseline schedule",
    count,
    brief: `${input.floors}-storey villa, ${formatSar(input.built_up_area_m2)} m² built on a ${formatSar(input.plot_area_m2)} m² plot, ${input.finish_level} finish, ${input.city}.`,
    data,
  };
}

// ---------------------------------------------------------------- Procurement

export function procurementLive(bundle: ProjectBundle) {
  const { record } = bundle;
  const progress = packageProgress(bundle);
  const statusOf = (wp: string) => {
    const pct = progress.get(wp) ?? 0;
    return pct >= 100 ? "Delivered" : pct > 0 ? "Ordered" : "To order";
  };

  const groups = new Map<string, unknown[][]>();
  for (const line of record.estimate.bom_lines) {
    const wp = mainPackage(line);
    const phase = WORK_PACKAGE_PHASE[wp] ?? "Other";
    const task = firstTaskOf(bundle, wp);
    const rows = groups.get(phase) ?? [];
    rows.push([
      line.item,
      CATEGORY_LABEL[line.category] ?? line.category,
      task?.name ?? "—",
      line.unit,
      line.qty,
      line.rate_sar,
      "—",
      statusOf(wp),
      line.rate_overridden ? "edited" : "est",
      false, // over budget: not tracked per line yet
      wp, // work package, matched against ?wp= from the To-do materials chip
    ]);
    groups.set(phase, rows);
  }
  const order = ["Site", "Structure", "MEP", "Finishes", "External", "Other"];
  const data = order.filter((name) => groups.has(name)).map((name) => [name, groups.get(name)]);

  const lines = record.estimate.bom_lines;
  const total = lines.reduce((sum, l) => sum + l.amount_sar, 0);
  const byStatus = (s: string) => lines.filter((l) => statusOf(mainPackage(l)) === s);
  const sum = (ls: BomLine[]) => ls.reduce((a, l) => a + l.amount_sar, 0);

  const categories = new Map<string, number>();
  for (const l of lines) {
    const name = CATEGORY_LABEL[l.category] ?? l.category;
    categories.set(name, (categories.get(name) ?? 0) + l.amount_sar);
  }
  const colors = ["#477176", "#c08552", "#5b7fa6", "#f5f5f2", "#c9b27c", "#8A8F92"];

  const longLead = byStatus("To order")
    .sort((a, b) => b.amount_sar - a.amount_sar)
    .slice(0, 4)
    .map((l) => {
      const needed = firstTaskOf(bundle, mainPackage(l))?.start_day ?? 0;
      const orderBy = Math.max(0, needed - LEAD_DAYS);
      return {
        name: l.item,
        lead: `${LEAD_DAYS / 7} weeks`,
        needed: formatDayShort(needed),
        orderBy: formatDayShort(orderBy),
        orderByDay: dayToDate(orderBy).toISOString(),
      };
    });

  return {
    projectName: displayName(record.name),
    projectLine: projectLine(bundle),
    count: lines.length,
    total,
    data,
    stData: [
      ["Delivered", byStatus("Delivered").length, sum(byStatus("Delivered")), "background: #3e7a57"],
      ["Ordered", byStatus("Ordered").length, sum(byStatus("Ordered")), "background: #3a6896"],
      [
        "To order",
        byStatus("To order").length,
        sum(byStatus("To order")),
        "background: #f8efe6; border: 1.5px dashed #96603a; box-sizing: border-box",
      ],
    ],
    catData: [...categories.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([name, value], i) => [name, value, colors[i % colors.length]]),
    top: [...lines]
      .sort((a, b) => b.amount_sar - a.amount_sar)
      .slice(0, 5)
      .map((l) => [l.item, WORK_PACKAGE_PHASE[mainPackage(l)] ?? "—", l.amount_sar]),
    longLead,
  };
}
