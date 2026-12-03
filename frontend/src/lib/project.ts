import { cookies } from "next/headers";
import { api, ApiError, type Dashboard, type ProjectRecord, type ProjectSummary, type Schedule } from "./api";

// The open project is kept in a cookie (set by /projects/[id]/open) so every page,
// including the To-do, Procurement and Schedule pages, shows the same one.
export const PROJECT_COOKIE = "bunyan-project";

// The backend counts days from day 0 (start of Month 0) and stores no calendar date.
// The UI anchors day 0 on the new-project form's default start date to show real dates.
export const PROJECT_START_UTC = Date.UTC(2026, 5, 1);

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function dayToDate(day: number) {
  return new Date(PROJECT_START_UTC + day * 86_400_000);
}

/** "14 Apr 2027" */
export function formatDay(day: number) {
  const d = dayToDate(day);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

/** "14 Apr" */
export function formatDayShort(day: number) {
  const d = dayToDate(day);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}

export function initials(name: string) {
  const words = name
    .replace(/\(.*?\)/g, "")
    .split(/[\s,]+/)
    .filter((w) => /^[A-Za-z]/.test(w));
  return (words.slice(0, 2).map((w) => w[0]).join("") || "P").toUpperCase();
}

/** Project name without the "(illustrative)" suffix the seed carries. */
export function displayName(name: string) {
  return name.replace(/\s*\(illustrative\)\s*/i, "").trim();
}

export async function listProjects() {
  return api<ProjectSummary[]>("/projects");
}

/** The open project: the cookie's choice if it still exists, else the newest project. */
export async function currentProjectId(): Promise<string | null> {
  const projects = await listProjects();
  if (!projects.length) return null;
  const chosen = (await cookies()).get(PROJECT_COOKIE)?.value;
  return projects.some((p) => p.id === chosen) ? chosen! : projects[projects.length - 1].id;
}

export type ProjectBundle = {
  record: ProjectRecord;
  schedule: Schedule;
  dashboard: Dashboard;
};

export async function loadProject(id: string): Promise<ProjectBundle> {
  const path = `/projects/${encodeURIComponent(id)}`;
  const [record, schedule, dashboard] = await Promise.all([
    api<ProjectRecord>(path),
    api<Schedule>(`${path}/schedule`),
    api<Dashboard>(`${path}/dashboard`),
  ]);
  return { record, schedule, dashboard };
}

/** Load the open project, or explain why it can't be shown. */
export async function loadCurrentProject(): Promise<
  { ok: true; bundle: ProjectBundle } | { ok: false; message: string }
> {
  try {
    const id = await currentProjectId();
    if (!id) return { ok: false, message: "No projects yet. Set one up from New project." };
    return { ok: true, bundle: await loadProject(id) };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof ApiError ? error.message : "Couldn't load the project.",
    };
  }
}

// Short labels for the five work packages, in schedule order.
export const PHASE_LABEL: Record<string, string> = {
  pre: "Preparation",
  site: "Site",
  structure: "Structure",
  mep: "MEP",
  finishes: "Finishes",
  external: "External",
};

export const WORK_PACKAGE_PHASE: Record<string, string> = {
  WP1_site_foundations: "Site",
  WP2_structure: "Structure",
  WP3_mep: "MEP",
  WP4_finishes: "Finishes",
  WP5_external: "External",
};

/**
 * A task's % complete. The backend only stores progress for tasks someone updated; a task with
 * no entry whose follow-on work has already started is shown as done (100).
 */
export function taskProgress({ record, schedule }: Pick<ProjectBundle, "record" | "schedule">, taskId: string) {
  const recorded = record.task_progress_pct[taskId];
  if (recorded !== undefined) return recorded;
  const seen = new Set<string>();
  const downstreamStarted = (id: string): boolean =>
    schedule.tasks.some((t) => {
      if (!t.depends_on.includes(id) || seen.has(t.id)) return false;
      seen.add(t.id);
      return (record.task_progress_pct[t.id] ?? 0) > 0 || downstreamStarted(t.id);
    });
  return downstreamStarted(taskId) ? 100 : 0;
}

/** Projects for the page-header switcher on the To-do, Procurement and Schedule pages. */
export async function projectChoices(): Promise<{ projects: { id: string; name: string }[]; currentId: string | null }> {
  try {
    const [projects, currentId] = await Promise.all([listProjects(), currentProjectId()]);
    return { projects: projects.map((p) => ({ id: p.id, name: displayName(p.name) })), currentId };
  } catch {
    return { projects: [], currentId: null };
  }
}
