// GET /search?q=… → header search results for the open project: tasks (matched by name, phase
// or date) and materials. Each result links to the page that shows it with ?q= pre-filled.

import { NextResponse, type NextRequest } from "next/server";
import { formatDay, loadCurrentProject, PHASE_LABEL, WORK_PACKAGE_PHASE } from "@/lib/project";

export const dynamic = "force-dynamic";

type SearchResult = { kind: "Task" | "Material"; title: string; detail: string; href: string };

const MAX = 8;

export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") ?? "").trim().toLowerCase();
  if (!q) return NextResponse.json({ results: [] });

  const result = await loadCurrentProject();
  if (!result.ok) return NextResponse.json({ results: [], error: result.message }, { status: 503 });
  const { record, schedule } = result.bundle;

  const tasks: SearchResult[] = schedule.tasks
    .filter((t) => t.type !== "milestone")
    .filter((t) => {
      const dates = `${formatDay(t.start_day)} ${formatDay(t.end_day)}`.toLowerCase();
      return t.name.toLowerCase().includes(q) || PHASE_LABEL[t.phase].toLowerCase().includes(q) || dates.includes(q);
    })
    .map((t) => ({
      kind: "Task",
      title: t.name,
      detail: `${PHASE_LABEL[t.phase]} · ${formatDay(t.start_day)} → ${formatDay(t.end_day)}`,
      href: `/schedule?q=${encodeURIComponent(t.name)}`,
    }));

  const materials: SearchResult[] = record.estimate.bom_lines
    .filter((l) => l.item.toLowerCase().includes(q) || l.category.replace(/_/g, " ").includes(q))
    .map((l) => {
      const wp = Object.entries(l.work_package_split).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "";
      return {
        kind: "Material",
        title: l.item,
        detail: `${WORK_PACKAGE_PHASE[wp] ?? "Materials"} · ${l.qty.toLocaleString("en-US")} ${l.unit}`,
        href: `/procurement?q=${encodeURIComponent(l.item)}`,
      };
    });

  // Interleave so both kinds show up when there are many matches.
  const results: SearchResult[] = [];
  for (let i = 0; results.length < MAX && (i < tasks.length || i < materials.length); i++) {
    if (tasks[i]) results.push(tasks[i]);
    if (materials[i] && results.length < MAX) results.push(materials[i]);
  }
  return NextResponse.json({ results, total: tasks.length + materials.length });
}
