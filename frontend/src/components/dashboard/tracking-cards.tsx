"use client";

// Cost control and change log cards on the Dashboard. They show the backend's control-engine
// figures (paid / committed / remaining / forecast / contingency) and record new payments,
// commitments and changes through the backend, then reload the page data. No sums are done here.

import { useId, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { FileSignature, Plus, Receipt } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { FlagIcon, WalletIcon, type ShellIcon } from "@/components/shell/shell-icons";
import { SurfaceCard } from "@/components/shell/surface-card";
import { postJson, type ChangeCreate, type ChangeType, type Commitment, type Payment } from "@/lib/api";
import type { ChangeView, MoneyView } from "@/lib/dashboard";
import { formatSar } from "@/lib/data";
import { cn } from "@/lib/utils";

const sectionTitle = "font-display text-[22px] leading-[31.9px] font-normal tracking-[-0.22px] text-ink";
const caption = "text-[12px] text-[#3F4649] dark:text-[#a3aaad]";
const primaryButton =
  "h-auto min-h-9 gap-1.5 rounded-full border-0 bg-teal-800 px-4 py-[9px] text-[12px] font-semibold text-white hover:bg-teal-900 dark:bg-[#87a3a6] dark:text-[#080a0b] dark:hover:bg-[#9bb4b7]";
const outlineButton =
  "h-auto min-h-9 gap-1.5 rounded-full border-[1.5px] border-[#BDBDB9] bg-transparent px-4 py-[9px] text-[12px] font-semibold text-teal-800 hover:border-[#8A8F92] hover:bg-transparent dark:border-[#2e3538] dark:text-[#f5f5f2] dark:hover:bg-transparent";
const field =
  "w-full rounded-[12px] border-[1.5px] border-[#d6dfdf] bg-white px-3 py-2 text-[13px] text-ink outline-none focus-visible:border-teal-500 dark:border-[#2e3538] dark:bg-[#151b1d] dark:text-[#f5f5f2]";
const fieldLabel = "flex flex-col gap-1 text-[12px] font-semibold text-[#3A3F42] dark:text-[#c2d3d4]";

function IconBadge({ icon: Icon }: { icon: ShellIcon }) {
  return (
    <span
      aria-hidden
      className="flex size-[38px] flex-none items-center justify-center rounded-full bg-[linear-gradient(160deg,#698f93,#284346)] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]"
    >
      <Icon className="size-[18px]" />
    </span>
  );
}

/** POST to the backend, then reload the server data so every card shows the new figures. */
function useSave() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [refreshing, startTransition] = useTransition();
  const [error, setError] = useState<string>();
  const save = async (path: string, body: unknown) => {
    setSaving(true);
    setError(undefined);
    try {
      await postJson(path, body);
      startTransition(() => router.refresh());
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't save.");
      return false;
    } finally {
      setSaving(false);
    }
  };
  return { save, busy: saving || refreshing, error, setError };
}

/** "1,250,000" or "1250000" → 1250000; anything else → NaN. */
function parseSar(text: string) {
  const clean = text.replace(/[,\s]/g, "");
  return /^\d+$/.test(clean) ? Number(clean) : NaN;
}

// ---------------------------------------------------------------- Cost control

export function CostControlCard({
  projectId,
  money,
  payments,
  commitments,
  month,
}: {
  projectId: string;
  money: MoneyView;
  payments: Payment[];
  commitments: Commitment[];
  month: number;
}) {
  const total = Math.max(1, money.forecastFinal);
  const share = (v: number) => `${Math.max(0, Math.min(100, (v / total) * 100))}%`;
  const contingencyShare = money.contingencyStart ? (money.contingencyLeft / money.contingencyStart) * 100 : 0;
  const under = money.vsBudget >= 0;

  const figures = [
    { label: "Paid", value: money.paid, swatch: "bg-teal-800 dark:bg-[#87a3a6]" },
    { label: "Committed, not paid", value: money.committed, swatch: "bg-[#698f93]" },
    { label: "Remaining", value: money.remaining, swatch: "border-[1.5px] border-[#8a9ea0] bg-transparent" },
  ];

  return (
    <SurfaceCard surface="glass-card" role="region" aria-labelledby="h-cost" className="gap-4 px-6 py-[22px]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <IconBadge icon={WalletIcon} />
          <div>
            <CardTitle id="h-cost" role="heading" aria-level={2} className={sectionTitle}>
              Cost control
            </CardTitle>
            <div className={caption}>Forecast = work packages + approved changes + risk forecast</div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <MoneyDialog kind="payment" projectId={projectId} month={month} />
          <MoneyDialog kind="commitment" projectId={projectId} month={month} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {figures.map((f) => (
          <div key={f.label} className="flex flex-col gap-0.5">
            <span className="flex items-center gap-1.5 text-[12px] text-[#3A3F42] dark:text-[#f5f5f2]">
              <span className={cn("size-2.5 rounded-[3px]", f.swatch)} />
              {f.label}
            </span>
            <span className="font-display text-[24px] leading-[30px] tracking-[-0.24px]">{formatSar(f.value)}</span>
          </div>
        ))}
        <div className="flex flex-col gap-0.5">
          <span className="text-[12px] text-[#3A3F42] dark:text-[#f5f5f2]">Forecast final cost</span>
          <span className="font-display text-[24px] leading-[30px] tracking-[-0.24px]">{formatSar(money.forecastFinal)}</span>
          <span
            className={cn(
              "w-fit rounded-full px-2 py-px text-[11px] font-semibold",
              under ? "bg-success-bg text-success" : "bg-[#fbedeb] text-[#b4443a] dark:bg-[#3a1f1c] dark:text-[#eb8c82]"
            )}
          >
            SAR {formatSar(Math.abs(money.vsBudget))} {under ? "under" : "over"} budget
          </span>
        </div>
      </div>

      <div
        role="img"
        aria-label={`Of the SAR ${formatSar(money.forecastFinal)} forecast: paid ${formatSar(money.paid)}, committed ${formatSar(money.committed)}, remaining ${formatSar(money.remaining)}`}
        className="flex h-3.5 overflow-hidden rounded-full bg-track"
      >
        <span className="h-full bg-teal-800 dark:bg-[#87a3a6]" style={{ width: share(money.paid) }} />
        <span className="h-full bg-[#698f93]" style={{ width: share(money.committed) }} />
      </div>

      <div className="flex flex-col gap-1.5 border-t border-divider pt-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="text-[13px] font-semibold">Contingency left</span>
          <span className={caption}>
            <b className="text-[14px] text-ink">SAR {formatSar(money.contingencyLeft)}</b> of {formatSar(money.contingencyStart)} ·
            changes with a cost draw on it
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-track">
          <span
            className={cn(
              "block h-full rounded-full",
              contingencyShare < 25 ? "bg-[#b4443a]" : contingencyShare < 50 ? "bg-[#c08552]" : "bg-[#698f93]"
            )}
            style={{ width: `${Math.max(0, Math.min(100, contingencyShare))}%` }}
          />
        </div>
      </div>

      <div className="grid gap-4 border-t border-divider pt-3 md:grid-cols-2">
        <EntryList
          title="Latest payments"
          empty="No payments recorded yet."
          rows={payments.slice(0, 3).map((p) => ({ id: p.id, label: p.description, meta: `${p.id} · M${p.month}`, amount: p.amount_sar }))}
          total={payments.length}
        />
        <EntryList
          title="Commitments"
          empty="No commitments recorded yet."
          rows={commitments.slice(0, 3).map((c) => ({ id: c.id, label: c.description, meta: c.id, amount: c.amount_sar }))}
          total={commitments.length}
        />
      </div>
    </SurfaceCard>
  );
}

function EntryList({
  title,
  empty,
  rows,
  total,
}: {
  title: string;
  empty: string;
  rows: { id: string; label: string; meta: string; amount: number }[];
  total: number;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[11px] font-semibold tracking-[0.06em] text-[#3F4649] uppercase dark:text-[#a3aaad]">
        {title} {total > rows.length ? `· latest ${rows.length} of ${total}` : ""}
      </span>
      {rows.length ? (
        rows.map((r) => (
          <div key={r.id} className="flex items-baseline justify-between gap-3 text-[13px]">
            <span className="flex min-w-0 flex-col">
              <span className="truncate">{r.label}</span>
              <span className={caption}>{r.meta}</span>
            </span>
            <span className="font-semibold whitespace-nowrap">SAR {formatSar(r.amount)}</span>
          </div>
        ))
      ) : (
        <span className={caption}>{empty}</span>
      )}
    </div>
  );
}

function MoneyDialog({ kind, projectId, month }: { kind: "payment" | "commitment"; projectId: string; month: number }) {
  const ids = useId();
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [paidMonth, setPaidMonth] = useState(String(month));
  const { save, busy, error, setError } = useSave();
  const isPayment = kind === "payment";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountSar = parseSar(amount);
    if (!(amountSar > 0)) return setError("Enter an amount in SAR, more than 0.");
    if (!description.trim()) return setError("Add a short description.");
    const monthNumber = Number(paidMonth);
    if (isPayment && !(Number.isInteger(monthNumber) && monthNumber >= 0 && monthNumber <= 60))
      return setError("Month must be a whole number from 0 to 60.");
    const body = isPayment
      ? { amount_sar: amountSar, description: description.trim(), month: monthNumber }
      : { amount_sar: amountSar, description: description.trim() };
    const ok = await save(`/projects/${encodeURIComponent(projectId)}/${isPayment ? "payments" : "commitments"}`, body);
    if (ok) setOpen(false);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) {
          setAmount("");
          setDescription("");
          setPaidMonth(String(month));
          setError(undefined);
        }
      }}
    >
      <DialogTrigger render={<Button className={isPayment ? primaryButton : outlineButton} />}>
        {isPayment ? <Receipt aria-hidden className="size-3.5" /> : <FileSignature aria-hidden className="size-3.5" />}
        {isPayment ? "Record payment" : "Record commitment"}
      </DialogTrigger>
      <DialogContent className="gap-4 rounded-[22px] bg-white p-5 text-ink sm:max-w-[420px] dark:bg-[#20262a] dark:text-[#f5f5f2]">
        <DialogHeader>
          <DialogTitle className="font-display text-[20px]">{isPayment ? "Record a payment" : "Record a commitment"}</DialogTitle>
          <DialogDescription className={caption}>
            {isPayment
              ? "Money actually paid, for example an approved interim payment certificate."
              : "Money agreed but not paid yet, for example a signed subcontract or purchase order."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="flex flex-col gap-3" noValidate>
          <label className={fieldLabel} htmlFor={`${ids}-amount`}>
            Amount (SAR, excl. VAT)
            <input
              id={`${ids}-amount`}
              inputMode="numeric"
              autoComplete="off"
              placeholder="e.g. 120,000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className={field}
            />
          </label>
          <label className={fieldLabel} htmlFor={`${ids}-desc`}>
            Description
            <input
              id={`${ids}-desc`}
              maxLength={300}
              placeholder={isPayment ? "e.g. IPC-05 structure works" : "e.g. Electrical subcontract signed"}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={field}
            />
          </label>
          {isPayment ? (
            <label className={fieldLabel} htmlFor={`${ids}-month`}>
              Project month
              <input
                id={`${ids}-month`}
                type="number"
                min={0}
                max={60}
                value={paidMonth}
                onChange={(e) => setPaidMonth(e.target.value)}
                className={field}
              />
              <span className={cn(caption, "font-normal")}>Month 0 is pre-construction. Now is month {month}.</span>
            </label>
          ) : null}
          {error ? (
            <p role="alert" className="text-[12px] text-[#b4443a] dark:text-[#eb8c82]">
              {error}
            </p>
          ) : null}
          <DialogFooter className="-mx-5 -mb-5 rounded-b-[22px] bg-transparent px-5 pb-5 dark:border-[#2e3538]">
            <Button type="button" onClick={() => setOpen(false)} className={outlineButton}>
              Cancel
            </Button>
            <Button type="submit" disabled={busy} className={primaryButton}>
              {busy ? "Saving…" : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ---------------------------------------------------------------- Change log

const TYPE_LABEL: Record<ChangeType, string> = {
  change_request: "Change request",
  procurement_risk: "Procurement risk",
  quote_variance: "Quote variance",
  risk_forecast: "Risk forecast",
};

function statusOf(c: Pick<ChangeView, "approvedBy" | "forecast">) {
  if (c.forecast) return { label: "Forecast", className: "bg-[#faf3e3] text-[#8f6210] dark:bg-[#33290f] dark:text-[#e3c27a]" };
  if (c.approvedBy) return { label: `Approved · ${c.approvedBy}`, className: "bg-success-bg text-success" };
  return { label: "Not approved", className: "bg-[rgba(8,10,11,0.06)] text-ink-muted dark:bg-white/6" };
}

export function ChangeLogCard({
  projectId,
  changes,
  taskOptions,
  month,
}: {
  projectId: string;
  changes: ChangeView[];
  taskOptions: { id: string; name: string }[];
  month: number;
}) {
  return (
    <SurfaceCard surface="glass-card" role="region" aria-labelledby="h-changes" className="gap-3 px-6 py-[22px]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <IconBadge icon={FlagIcon} />
          <div>
            <CardTitle id="h-changes" role="heading" aria-level={2} className={sectionTitle}>
              Changes
            </CardTitle>
            <div className={caption}>Change orders, risks and quote variances, newest first</div>
          </div>
        </div>
        <LogChangeDialog projectId={projectId} taskOptions={taskOptions} month={month} />
      </div>
      {changes.length ? (
        <div className="flex max-h-[420px] flex-col overflow-y-auto">
          {changes.map((c) => {
            const status = statusOf(c);
            return (
              <div
                key={c.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-1 border-t border-divider py-[11px]"
              >
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="font-medium leading-[1.35]">{c.title}</span>
                  <span className={caption}>
                    {c.id} · M{c.month} · {TYPE_LABEL[c.type] ?? c.type}
                    {c.taskName ? ` · ${c.taskName}` : ""}
                  </span>
                </span>
                <span className="flex flex-col items-end gap-1 text-right">
                  <span className="text-[13px] font-semibold whitespace-nowrap">
                    {c.cost ? `SAR ${formatSar(c.cost)}` : "No cost"}
                    {c.days ? <span className="text-danger dark:text-[#eb8c82]"> · +{c.days} days</span> : null}
                  </span>
                  <span className={cn("rounded-full px-2 py-px text-[11px] font-semibold whitespace-nowrap", status.className)}>
                    {status.label}
                  </span>
                  {c.contingencyAfter != null ? (
                    <span className={cn(caption, "whitespace-nowrap")}>contingency after: {formatSar(c.contingencyAfter)}</span>
                  ) : null}
                </span>
              </div>
            );
          })}
        </div>
      ) : (
        <p className={cn(caption, "border-t border-divider py-3")}>No changes logged yet.</p>
      )}
    </SurfaceCard>
  );
}

type Decision = "engineer" | "owner" | "forecast" | "pending";

function LogChangeDialog({
  projectId,
  taskOptions,
  month,
}: {
  projectId: string;
  taskOptions: { id: string; name: string }[];
  month: number;
}) {
  const ids = useId();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [type, setType] = useState<ChangeType>("change_request");
  const [cost, setCost] = useState("");
  const [days, setDays] = useState("0");
  const [task, setTask] = useState("");
  const [decision, setDecision] = useState<Decision>("engineer");
  const { save, busy, error, setError } = useSave();

  const reset = () => {
    setTitle("");
    setType("change_request");
    setCost("");
    setDays("0");
    setTask("");
    setDecision("engineer");
    setError(undefined);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return setError("Give the change a title.");
    const costSar = cost.trim() ? parseSar(cost) : 0;
    if (Number.isNaN(costSar)) return setError("Cost must be a whole number of SAR (0 if none).");
    const delay = Number(days || 0);
    if (!(Number.isInteger(delay) && delay >= 0)) return setError("Delay must be a whole number of days (0 if none).");
    const body: ChangeCreate = {
      month,
      type,
      title: title.trim(),
      cost_sar: costSar,
      days: delay,
      days_avoided: 0,
      approved_by: decision === "engineer" || decision === "owner" ? decision : null,
      affects_task_id: task || null,
      forecast: decision === "forecast",
    };
    const ok = await save(`/projects/${encodeURIComponent(projectId)}/changes`, body);
    if (ok) setOpen(false);
  };

  const movesSchedule = (decision === "engineer" || decision === "owner") && Number(days) > 0 && !!task;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) reset();
      }}
    >
      <DialogTrigger render={<Button className={primaryButton} />}>
        <Plus aria-hidden className="size-3.5" />
        Log a change
      </DialogTrigger>
      <DialogContent className="gap-4 rounded-[22px] bg-white p-5 text-ink sm:max-w-[480px] dark:bg-[#20262a] dark:text-[#f5f5f2]">
        <DialogHeader>
          <DialogTitle className="font-display text-[20px]">Log a change</DialogTitle>
          <DialogDescription className={caption}>
            Recorded for month {month}. Any cost is taken from the contingency.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="flex flex-col gap-3" noValidate>
          <label className={fieldLabel} htmlFor={`${ids}-title`}>
            What changed?
            <input
              id={`${ids}-title`}
              maxLength={300}
              placeholder="e.g. Client added a second kitchen island"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={field}
            />
          </label>
          <label className={fieldLabel} htmlFor={`${ids}-type`}>
            Type
            <select
              id={`${ids}-type`}
              value={type}
              onChange={(e) => {
                const next = e.target.value as ChangeType;
                setType(next);
                if (next === "risk_forecast") setDecision("forecast");
              }}
              className={field}
            >
              {(Object.keys(TYPE_LABEL) as ChangeType[]).map((t) => (
                <option key={t} value={t}>
                  {TYPE_LABEL[t]}
                </option>
              ))}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className={fieldLabel} htmlFor={`${ids}-cost`}>
              Cost (SAR, excl. VAT)
              <input
                id={`${ids}-cost`}
                inputMode="numeric"
                autoComplete="off"
                placeholder="0"
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                className={field}
              />
            </label>
            <label className={fieldLabel} htmlFor={`${ids}-days`}>
              Delay (days)
              <input
                id={`${ids}-days`}
                type="number"
                min={0}
                value={days}
                onChange={(e) => setDays(e.target.value)}
                className={field}
              />
            </label>
          </div>
          <label className={fieldLabel} htmlFor={`${ids}-task`}>
            Affected task
            <select id={`${ids}-task`} value={task} onChange={(e) => setTask(e.target.value)} className={field}>
              <option value="">None</option>
              {taskOptions.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
          <fieldset className="flex flex-col gap-1.5">
            <legend className="mb-1 text-[12px] font-semibold text-[#3A3F42] dark:text-[#c2d3d4]">Decision</legend>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  ["engineer", "Approved by engineer"],
                  ["owner", "Approved by owner"],
                  ["pending", "Not approved yet"],
                  ["forecast", "Forecast only"],
                ] as [Decision, string][]
              ).map(([value, label]) => (
                <label
                  key={value}
                  className={cn(
                    "flex cursor-pointer items-center gap-2 rounded-[12px] border-[1.5px] px-3 py-2 text-[12px]",
                    decision === value
                      ? "border-teal-800 bg-[#f0f5f5] font-semibold dark:border-[#87a3a6] dark:bg-[#151b1d]"
                      : "border-[#d6dfdf] dark:border-[#2e3538]"
                  )}
                >
                  <input
                    type="radio"
                    name={`${ids}-decision`}
                    value={value}
                    checked={decision === value}
                    onChange={() => setDecision(value)}
                    className="accent-[#284346]"
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
          <p className={cn(caption, "rounded-[12px] bg-[#f0f5f5] px-3 py-2 dark:bg-[#151b1d]")}>
            {movesSchedule
              ? "This will push the affected task back and may move the forecast handover."
              : "Only an approved change with a delay and an affected task moves the schedule."}
          </p>
          {error ? (
            <p role="alert" className="text-[12px] text-[#b4443a] dark:text-[#eb8c82]">
              {error}
            </p>
          ) : null}
          <DialogFooter className="-mx-5 -mb-5 rounded-b-[22px] bg-transparent px-5 pb-5 dark:border-[#2e3538]">
            <Button type="button" onClick={() => setOpen(false)} className={outlineButton}>
              Cancel
            </Button>
            <Button type="submit" disabled={busy} className={primaryButton}>
              {busy ? "Saving…" : "Log change"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
