// Typed access to Noran's backend (contract/openapi.json). Server components call it
// directly; the browser goes through the /api rewrite in next.config.ts.

const API_URL = process.env.BUNYAN_API_URL ?? "http://localhost:8000";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message);
  }
}

async function readError(response: Response) {
  try {
    const data = await response.json();
    if (typeof data?.detail === "string") return data.detail;
    if (Array.isArray(data?.detail)) return data.detail.map((d: { msg?: string }) => d.msg).join("; ");
  } catch {}
  return `Request failed (${response.status})`;
}

/** Call the backend. On the server the full URL is used; in the browser the /api proxy. */
export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const base = typeof window === "undefined" ? API_URL : "";
  let response: Response;
  try {
    response = await fetch(`${base}/api${path}`, { cache: "no-store", ...init });
  } catch {
    throw new ApiError("Bunyan's backend isn't reachable. Start it on port 8000 and reload.", 503);
  }
  if (!response.ok) throw new ApiError(await readError(response), response.status);
  return response.json() as Promise<T>;
}

export function postJson<T>(path: string, body: unknown, init?: RequestInit) {
  return api<T>(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    ...init,
  });
}

export function patchJson<T>(path: string, body: unknown, init?: RequestInit) {
  return api<T>(path, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    ...init,
  });
}

// ---- Types (subset of contract/openapi.json that the pages use) ----

export type FinishLevel = "economy" | "standard" | "premium";

export type ProjectInput = {
  built_up_area_m2: number;
  plot_area_m2: number;
  floors: number;
  has_roof_annex: boolean;
  has_basement: boolean;
  finish_level: FinishLevel;
  city: string;
  duration_months?: number;
  annual_inflation_pct?: number;
  rate_overrides?: Record<string, number>;
};

export type BomLine = {
  id: string;
  category: string;
  item: string;
  unit: string;
  qty: number;
  rate_sar: number;
  amount_sar: number;
  rate_overridden: boolean;
  work_package_split: Record<string, number>;
};

export type WorkPackageBudget = {
  id: string;
  name: string;
  months: string;
  materials_sar: number;
  budget_sar: number;
};

export type AllowanceLine = { id: string; item: string; baseline_sar: number };

export type Estimate = {
  project: ProjectInput;
  bom_lines: BomLine[];
  work_packages: WorkPackageBudget[];
  materials_total_sar: number;
  work_packages_total_sar: number;
  contingency_pct: number;
  contingency_sar: number;
  subtotal_excl_vat_sar: number;
  vat_pct: number;
  vat_sar: number;
  total_incl_vat_sar: number;
  cost_per_m2_excl_vat_sar: number;
  allowances: AllowanceLine[];
  allowances_total_sar: number;
  proposed_budget_sar: number;
  assumptions: string[];
  warnings: string[];
  disclaimer: string;
};

export type BudgetProposal = {
  status: "proposed" | "accepted";
  proposed_budget_sar: number;
  accepted_budget_sar: number | null;
};

export type ProjectSummary = {
  id: string;
  name: string;
  city: string;
  built_up_area_m2: number;
  total_incl_vat_sar: number;
  illustrative: boolean;
};

export type ProjectRecord = {
  id: string;
  name: string;
  input: ProjectInput;
  estimate: Estimate;
  budget: BudgetProposal;
  task_progress_pct: Record<string, number>;
  status_day: number;
  payments: Payment[];
  commitments: Commitment[];
  illustrative: boolean;
};

/** Money actually paid (POST /projects/{id}/payments). */
export type Payment = { id: string; month: number; amount_sar: number; description: string };

/** Money agreed but not yet paid, e.g. a signed subcontract (POST /projects/{id}/commitments). */
export type Commitment = { id: string; amount_sar: number; description: string };

export type ScheduleTask = {
  id: string;
  phase: "pre" | "site" | "structure" | "mep" | "finishes" | "external";
  name: string;
  type: "task" | "milestone" | "hold_point";
  baseline_start_day: number;
  baseline_end_day: number;
  start_day: number;
  end_day: number;
  duration_days: number;
  float_days: number;
  is_critical: boolean;
  is_hold_point: boolean;
  depends_on: string[];
  work_package_id: string | null;
};

export type Schedule = {
  tasks: ScheduleTask[];
  critical_path: string[];
  baseline_handover_day: number;
  forecast_handover_day: number;
  slip_days: number;
};

export type ChangeType = "change_request" | "procurement_risk" | "quote_variance" | "risk_forecast";

export type ChangeEvent = {
  id: string;
  month: number;
  type: ChangeType;
  title: string;
  cost_sar: number;
  days: number;
  days_avoided: number;
  approved_by: "engineer" | "owner" | null;
  affects_task_id: string | null;
  forecast: boolean;
};

/** Body of POST /projects/{id}/changes. */
export type ChangeCreate = Omit<ChangeEvent, "id">;

export type ContingencyEntry = { label: string; amount_sar: number; balance_after_sar: number };

export type WorkPackageProgress = {
  id: string;
  name: string;
  steps_total: number;
  steps_done: number;
  percent_complete: number;
};

export type Dashboard = {
  status_day: number;
  planned_progress_pct: number;
  actual_progress_pct: number;
  work_package_progress: WorkPackageProgress[];
  budget_excl_vat_sar: number;
  work_packages_baseline_sar: number;
  approved_changes_sar: number;
  risk_forecast_sar: number;
  forecast_final_cost_sar: number;
  forecast_vs_budget_sar: number;
  paid_sar: number;
  committed_unpaid_sar: number;
  remaining_uncommitted_sar: number;
  contingency_start_sar: number;
  contingency_left_sar: number;
  contingency_ledger: ContingencyEntry[];
  baseline_handover_day: number;
  forecast_handover_day: number;
  handover_slip_days: number;
  change_log: ChangeEvent[];
};

/** GET /api/projects/{id}/notifications: Arabic notices for approved/rejected inspections and approved changes. */
export type ProjectNotification = {
  id: string;
  kind: "inspection_approved" | "inspection_rejected" | "change_approved" | string;
  text_ar: string;
  source: string;
  facts: Record<string, string | number | null | undefined>;
};
