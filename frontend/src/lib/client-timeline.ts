// The homeowner's progress update ("Share client timeline"): progress, phases, milestones and
// the handover date, built from the backend's schedule and dashboard. Client-safe by design:
// no costs, suppliers, rates or internal notes go in here.

import { displayName, formatDay, formatDayShort, PHASE_LABEL, taskProgress, WORK_PACKAGE_PHASE, type ProjectBundle } from "./project";
import { LOOKAHEAD_DAYS } from "./dashboard";

export type PhaseStatus = "Done" | "In progress" | "Upcoming";

export type ClientTimeline = {
  projectName: string;
  location: string;
  asOf: string;
  progress: number;
  plannedProgress: number;
  plannedHandover: string;
  expectedHandover: string;
  slipDays: number;
  phases: { name: string; dates: string; progress: number; status: PhaseStatus }[];
  milestones: { name: string; date: string; done: boolean; inspection: boolean }[];
  comingUp: { when: string; name: string; note: string }[];
};

const PHASES = ["pre", "site", "structure", "mep", "finishes", "external"] as const;

/**
 * Planner wording → homeowner wording: "Handover (baseline end of M14)" → "Handover",
 * "Pressure test hold point" → "Pressure test" (it is tagged as an engineer inspection instead).
 */
function clientName(name: string) {
  return name
    .replace(/\s*\(.*?\)\s*/g, " ")
    .replace(/\bhold point\b/i, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function buildClientTimeline(bundle: ProjectBundle): ClientTimeline {
  const { record, schedule, dashboard } = bundle;
  const today = dashboard.status_day;
  const wpProgress = new Map(dashboard.work_package_progress.map((wp) => [wp.id, wp.percent_complete]));
  const phaseByWp = new Map(Object.entries(WORK_PACKAGE_PHASE).map(([wp, label]) => [label, wp]));

  const phases = PHASES.flatMap((phase) => {
    const tasks = schedule.tasks.filter((t) => t.phase === phase && t.type === "task");
    if (!tasks.length) return [];
    const start = Math.min(...tasks.map((t) => t.start_day));
    const end = Math.max(...tasks.map((t) => t.end_day));
    const name = PHASE_LABEL[phase];
    const wp = phaseByWp.get(name);
    const progress = Math.round(
      wp !== undefined && wpProgress.has(wp)
        ? wpProgress.get(wp)!
        : tasks.reduce((sum, t) => sum + taskProgress(bundle, t.id), 0) / tasks.length
    );
    const status: PhaseStatus = progress >= 100 ? "Done" : progress > 0 || start <= today ? "In progress" : "Upcoming";
    return [{ name, dates: `${formatDayShort(start)} – ${formatDay(end)}`, progress, status }];
  });

  const milestones = schedule.tasks
    .filter((t) => t.type !== "task")
    .sort((a, b) => a.start_day - b.start_day)
    .map((t) => ({
      name: clientName(t.name),
      date: formatDay(t.start_day),
      done: t.start_day <= today,
      inspection: t.type === "hold_point",
    }));

  const comingUp = schedule.tasks
    .filter((t) => t.type === "task" && taskProgress(bundle, t.id) < 100)
    .filter((t) => t.start_day <= today + LOOKAHEAD_DAYS && t.end_day >= today)
    // work already under way first, then what starts next
    .sort((a, b) => Number(a.start_day > today) - Number(b.start_day > today) || a.start_day - b.start_day)
    .slice(0, 6)
    .map((t) =>
      t.start_day <= today
        ? { when: "Now", name: t.name, note: `in progress · due ${formatDayShort(t.end_day)}` }
        : { when: formatDayShort(t.start_day), name: t.name, note: "starts" }
    );

  return {
    projectName: displayName(record.name),
    location: `${record.input.city} · ${record.input.floors}-storey villa · ${record.input.built_up_area_m2} m²`,
    asOf: formatDay(today),
    progress: Math.round(dashboard.actual_progress_pct),
    plannedProgress: Math.round(dashboard.planned_progress_pct),
    plannedHandover: formatDay(dashboard.baseline_handover_day),
    expectedHandover: formatDay(dashboard.forecast_handover_day),
    slipDays: dashboard.handover_slip_days,
    phases,
    milestones,
    comingUp,
  };
}
