import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { FlagIcon, TimerIcon, WalletIcon, type ShellIcon } from "@/components/shell/shell-icons";
import { SurfaceCard } from "@/components/shell/surface-card";
import {
  CHART_MAX_SAR,
  CHART_TICKS,
  formatTick,
  type ComingUpStatus,
  type dashboard as DashboardData,
} from "@/lib/dashboard";
import { formatSar } from "@/lib/data";
import { cn } from "@/lib/utils";

type Dashboard = typeof DashboardData;
type Phase = Dashboard["phases"][number];

const sectionTitle =
  "font-display text-[22px] leading-[31.9px] font-normal tracking-[-0.22px] text-ink";
const caption = "text-[12px] text-[#3F4649] dark:text-[#a3aaad]";
const outlinePill =
  "h-auto rounded-full border-[1.5px] border-[#BDBDB9] bg-transparent font-normal hover:border-[#8A8F92] hover:bg-transparent dark:border-[#2e3538] dark:bg-transparent dark:hover:border-[#8A8F92] dark:hover:bg-transparent";

export function DashboardTitle({ data }: { data: Dashboard }) {
  return (
    <div className="flex flex-col gap-2.5">
      <div>
        <h1 className="font-display text-[40px] leading-[46px] font-semibold tracking-[-0.8px] text-white">
          {data.projectName} dashboard.
        </h1>
        <p className="mt-2.5 text-[15px] leading-[21.75px] text-white/84">
          Here&apos;s where this build stands.
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Badge className="h-auto rounded-full border-0 bg-[rgb(230,230,226)] px-3 py-1 dark:bg-[#2a3134] text-[12px] leading-[1.45] font-normal text-ink">
          {data.status}
        </Badge>
        <span className="text-[12px] text-white/84">Last updated {data.lastUpdated}</span>
      </div>
    </div>
  );
}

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

export function BudgetCard({ budget, spent }: { budget: number; spent: number }) {
  const share = budget ? spent / budget : 0;
  const percent = Math.round(share * 100);
  const over = spent > budget;
  const left = budget - spent;

  return (
    <SurfaceCard
      surface="glass-card"
      role="region"
      aria-label="Budget and spend"
      className="flex-[1_1_520px] gap-3.5 px-5 py-[18px]"
    >
      <div className="flex items-center gap-2.5">
        <IconBadge icon={WalletIcon} />
        <span className="text-[#3A3F42] dark:text-[#f5f5f2]">Budget &amp; spend</span>
      </div>

      <div className="-mr-0.5 grid grid-cols-[minmax(0,294fr)_minmax(0,295fr)] gap-4">
        <div className="flex flex-col gap-0.5">
          <span className="flex items-center gap-1.5 text-[12px] text-[#3A3F42] dark:text-[#f5f5f2]">
            <span className="size-2.5 rounded-[3px] border-[1.5px] border-teal-800" />
            Budget
          </span>
          <span className="flex items-baseline gap-1.5">
            <span className="font-display text-[32px] leading-[35.2px] tracking-[-0.32px]">
              {formatSar(budget)}
            </span>
            <span className={caption}>SAR</span>
          </span>
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="flex items-center gap-1.5 text-[12px] text-[#3A3F42] dark:text-[#f5f5f2]">
            <span className="size-2.5 rounded-[3px] bg-teal-800 dark:bg-[#87a3a6]" />
            Spent
          </span>
          <span className="flex items-baseline gap-1.5">
            <span className="font-display text-[32px] leading-[35.2px] tracking-[-0.32px]">
              {formatSar(spent)}
            </span>
            <span className={caption}>SAR</span>
            <span className={caption}>{percent}% of budget</span>
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Progress
          value={Math.min(share * 100, 100)}
          aria-label={`Spent ${formatSar(spent)} of a ${formatSar(budget)} budget`}
          className={cn(
            "relative -mr-0.5 block **:data-[slot=progress-track]:h-[30px] **:data-[slot=progress-track]:bg-track **:data-[slot=progress-indicator]:rounded-full",
            over
              ? "**:data-[slot=progress-indicator]:bg-danger"
              : "**:data-[slot=progress-indicator]:bg-[linear-gradient(90deg,#284346,#477176)]"
          )}
        >
          {spent > 0 ? (
            <span
              aria-hidden
              style={{ width: `${Math.min(share * 100, 100)}%` }}
              className="pointer-events-none absolute inset-y-0 left-0 z-10 flex items-center justify-end pr-3 text-[12px] font-semibold text-white"
            >
              {percent}%
            </span>
          ) : null}
          <span
            aria-hidden
            className={cn(
              "pointer-events-none absolute top-1/2 right-3.5 z-10 -translate-y-1/2 text-[12px]",
              over ? "font-semibold text-white" : "text-[#3A3F42] dark:text-[#f5f5f2]"
            )}
          >
            {spent === 0
              ? "Nothing spent yet"
              : over
                ? `SAR ${formatSar(-left)} over`
                : `SAR ${formatSar(left)} left`}
          </span>
        </Progress>
        <div className="flex justify-between text-[11px] leading-4 text-[#3F4649] dark:text-[#a3aaad]">
          <span>0</span>
          <span>SAR {formatSar(budget)}</span>
        </div>
      </div>
    </SurfaceCard>
  );
}

export function ForecastCard({ forecast }: { forecast: Dashboard["forecast"] }) {
  const { slipDays } = forecast;

  return (
    <SurfaceCard
      surface="glass-card"
      role="region"
      aria-label="Forecast handover"
      className="flex-[0_0_301px] justify-between gap-3 px-5 py-[18px]"
    >
      <div className="flex items-center gap-2.5">
        <IconBadge icon={FlagIcon} />
        <span className="flex-auto text-[#3A3F42] dark:text-[#f5f5f2]">Forecast handover</span>
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href="/schedule" />}
          className={cn(outlinePill, "px-3 py-1.5 text-[12px] whitespace-nowrap text-teal-800 hover:text-teal-800 dark:text-[#f5f5f2] dark:hover:text-[#f5f5f2]")}
        >
          View schedule ↗
        </Button>
      </div>
      <div className="flex items-baseline gap-1.5 text-[14px]">
        <span aria-hidden className={caption} />
        <span className="font-display text-[40px] leading-[44px] tracking-[-0.8px] whitespace-nowrap">
          {forecast.handover}
        </span>
      </div>
      <div className="flex items-center justify-between gap-2">
        <span className={caption}>planned {forecast.planned}</span>
        <span
          className={cn(
            "rounded-full px-2.5 py-[3px] text-[11px] leading-4 whitespace-nowrap",
            slipDays > 0 ? "bg-teal-50 dark:bg-teal-900 dark:text-[#c2d3d4]" : "bg-[#ecf4ef] text-[#3e7a57] dark:bg-[#15271c] dark:text-[#7dbf96]"
          )}
        >
          {slipDays > 0 ? `+${slipDays} days` : slipDays < 0 ? `−${-slipDays} days` : "On plan"}
        </span>
      </div>
    </SurfaceCard>
  );
}

function barHeight(value: number) {
  return (value / CHART_MAX_SAR) * 230;
}

export function BudgetByPhaseCard({ phases }: { phases: Phase[] }) {
  return (
    <SurfaceCard surface="glass-card" className="gap-1.5 p-6">
      <div className="flex items-start gap-3">
        <div className="flex-auto">
          <CardTitle role="heading" aria-level={2} className={sectionTitle}>
            Budget by phase
          </CardTitle>
          <div className={cn(caption, "mt-0.5")}>Planned vs spent for each construction phase</div>
        </div>
        <div className="flex flex-col items-end gap-3">
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/procurement" />}
            className={cn(outlinePill, "px-4 py-[9px] text-[13px] text-[#375a5e] hover:text-[#172a2c] dark:text-[#a7babb] dark:hover:text-[#f5f5f2]")}
          >
            View procurement
          </Button>
          <div className="flex gap-3.5 text-[12px] text-[#3A3F42] dark:text-[#f5f5f2]">
            <span className="flex items-center gap-[5px]">
              <span className="size-[11px] rounded-full border-[1.5px] border-dashed border-[#8A8F92] dark:border-[#2e3538]" />
              Planned
            </span>
            <span className="flex items-center gap-[5px]">
              <span className="size-[11px] rounded-full bg-teal-500" />
              Spent
            </span>
            <span className="flex items-center gap-[5px]">
              <span className="size-[11px] rounded-full bg-danger" />
              Over plan
            </span>
          </div>
        </div>
      </div>

      <div
        role="img"
        aria-label={`Planned budget versus amount spent for each of the ${phases.length} construction phases`}
        className="mt-[18px] flex gap-2.5"
      >
        <div className="relative h-[230px] w-10 flex-none">
          {CHART_TICKS.map((tick) => (
            <span
              key={tick}
              style={{ bottom: barHeight(tick) }}
              className="absolute right-0 translate-y-1/2 text-[11px] leading-4 text-[#3F4649] dark:text-[#a3aaad]"
            >
              {formatTick(tick)}
            </span>
          ))}
        </div>
        <div className="flex min-w-0 flex-auto flex-col gap-2">
          <div className="relative box-content h-[230px] border-b-[1.5px] border-[#BDBDB9] dark:border-[#2e3538]">
            {CHART_TICKS.map((tick) => (
              <span
                key={tick}
                style={{ bottom: barHeight(tick) }}
                className="absolute inset-x-0 h-px bg-track"
              />
            ))}
            <div className="absolute inset-y-0 left-0 -right-0.5 flex items-stretch gap-3">
              {phases.map((phase) => (
                <PhaseBar key={phase.name} phase={phase} />
              ))}
            </div>
          </div>
          <div className="-mr-0.5 flex gap-3">
            {phases.map((phase) => (
              <span
                key={phase.name}
                className={cn(
                  "flex-1 text-center text-[11px] leading-4",
                  phase.spent > phase.planned ? "font-semibold text-danger" : "text-[#3F4649] dark:text-[#a3aaad]"
                )}
              >
                {phase.name}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-3.5 text-[11px] leading-4 tracking-[0.66px] text-[#3F4649] dark:text-[#a3aaad] uppercase">
        Hover a phase for planned vs spent · spent = procurement items ordered or delivered
      </div>
    </SurfaceCard>
  );
}

function PhaseBar({ phase }: { phase: Phase }) {
  const over = phase.spent > phase.planned;
  const labelAt = barHeight(Math.max(phase.planned, phase.spent));
  const percent = phase.planned ? Math.round((phase.spent / phase.planned) * 100) : 0;

  return (
    <Tooltip>
      <TooltipTrigger
        render={<div className="relative h-[230px] min-w-0 flex-1" />}
        aria-label={`${phase.name}: planned SAR ${formatSar(phase.planned)}, spent SAR ${formatSar(phase.spent)}`}
      >
        <span
          style={{ height: barHeight(phase.planned) }}
          className="absolute inset-x-0 bottom-0 rounded-t-[12px] border-[1.5px] border-b-0 border-dashed border-[#a7babb]"
        />
        {phase.spent > 0 ? (
          <span
            style={{ height: barHeight(phase.spent) }}
            className={cn(
              "absolute inset-x-[3px] bottom-0 rounded-t-[10px]",
              over ? "bg-danger" : "bg-teal-500"
            )}
          />
        ) : null}
        <span
          style={{ bottom: labelAt }}
          className={cn(
            "absolute left-1/2 -translate-x-1/2 -translate-y-1 text-[10.5px] leading-[15px] whitespace-nowrap",
            phase.spent > 0 ? "font-semibold text-teal-800 dark:text-[#f5f5f2]" : "text-[#5F676A] dark:text-[#a3aaad]",
            over && "text-danger"
          )}
        >
          {formatSar(phase.spent > 0 ? phase.spent : phase.planned)}
          {over ? " · over" : null}
        </span>
      </TooltipTrigger>
      <TooltipContent>
        {phase.name} · Planned SAR {formatSar(phase.planned)} · Spent SAR {formatSar(phase.spent)} ·{" "}
        {percent}%
      </TooltipContent>
    </Tooltip>
  );
}

const statusChip: Record<ComingUpStatus, { label: string; className: string }> = {
  overdue: { label: "Overdue", className: "bg-[#fbedeb] text-[#b4443a] dark:bg-[#2e1614] dark:text-[#eb8c82]" },
  "at-risk": { label: "At risk", className: "bg-[#faf3e3] text-[#8f6210] dark:bg-[#2a2112] dark:text-[#e0b25c]" },
  "to-order": { label: "To order", className: "bg-[#f8efe6] text-[#96603a] dark:bg-[#2a1d13] dark:text-[#d9a57c]" },
  "on-track": { label: "On track", className: "bg-[#ecf4ef] text-[#3e7a57] dark:bg-[#15271c] dark:text-[#7dbf96]" },
};

export function ComingUpCard({ items }: { items: Dashboard["comingUp"] }) {
  return (
    <SurfaceCard surface="glass-card" className="gap-2.5 px-6 py-[22px]">
      <div className="flex items-center justify-between">
        <div>
          <CardTitle role="heading" aria-level={2} className={sectionTitle}>
            Coming up
          </CardTitle>
          <div className={cn(caption, "mt-0.5")}>Tasks and orders in the next 14 days</div>
        </div>
        <Button
          nativeButton={false}
          render={<Link href="/todo" />}
          className="h-auto min-h-9 gap-1.5 rounded-full border-0 bg-teal-800 px-4 py-[9px] text-[12px] font-semibold text-white hover:bg-teal-900 dark:bg-[#87a3a6] dark:text-[#080a0b] dark:hover:bg-[#9bb4b7]"
        >
          Open full to-do list ↗
        </Button>
      </div>
      {items.length ? (
        <div className="flex flex-col">
          {items.map((item) => {
            const chip = statusChip[item.status];
            return (
              <Link
                key={`${item.when}-${item.title}`}
                href={item.href}
                className="-mr-0.5 grid grid-cols-[64px_minmax(0,1fr)_minmax(0,1fr)_64px] items-center gap-3 border-t border-divider py-[11px] text-ink no-underline hover:bg-white/40 dark:hover:bg-white/5"
              >
                <span className="text-[12px] font-semibold">{item.when}</span>
                <span className="font-medium">{item.title}</span>
                <span className={caption}>{item.detail}</span>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-[3px] text-[11px] leading-4 font-semibold whitespace-nowrap",
                    chip.className
                  )}
                >
                  {chip.label}
                </span>
              </Link>
            );
          })}
        </div>
      ) : (
        <p className={cn(caption, "border-t border-divider py-3")}>Nothing due in the next 14 days.</p>
      )}
    </SurfaceCard>
  );
}

export function DelaysCard({ delays }: { delays: Dashboard["delays"] }) {
  const count = delays.length;

  return (
    <SurfaceCard surface="highlight" className="gap-3.5 p-6">
      <span
        aria-hidden
        className="flex size-[42px] flex-none items-center justify-center rounded-full bg-white text-teal-500 shadow-[0_6px_16px_rgba(0,0,0,0.18)] dark:bg-[#20262a] dark:text-[#87a3a6]"
      >
        <TimerIcon className="size-5" />
      </span>
      <CardTitle
        role="heading"
        aria-level={2}
        className="font-display text-[22px] leading-[29.7px] font-normal text-white"
      >
        {count ? `${count} ${count === 1 ? "delay" : "delays"}` : "No delays"}
      </CardTitle>
      {count ? (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-[11px] leading-4 tracking-[0.66px] text-white/80 uppercase">
            <span className="font-semibold">Delays</span>
            <span>{count}</span>
          </div>
          {delays.map((delay) => (
            <Link
              key={delay.label}
              href="/schedule"
              className="flex justify-between gap-2.5 rounded-[12px] bg-white px-3.5 py-[11px] text-teal-800 no-underline hover:bg-[#f2f6f6] dark:bg-[#20262a] dark:text-[#f5f5f2] dark:hover:bg-[#2a3134]"
            >
              <span>{delay.label}</span>
              <span className="font-semibold whitespace-nowrap text-danger dark:text-[#eb8c82]">{delay.amount}</span>
            </Link>
          ))}
        </div>
      ) : (
        <p className="text-white/84">Everything is on plan.</p>
      )}
    </SurfaceCard>
  );
}

export function ProgressCard({ phases, overall }: { phases: Phase[]; overall: number }) {
  return (
    <SurfaceCard surface="glass-card" className="gap-3 px-6 py-[22px]">
      <CardTitle role="heading" aria-level={2} className={sectionTitle}>
        Progress by phase
      </CardTitle>
      <div className="flex items-baseline gap-2">
        <span className="font-display text-[32px] leading-[46.4px]">{overall}%</span>
        <span className="text-[#3F4649] dark:text-[#a3aaad]">complete · weighted</span>
      </div>
      <div className="grid grid-cols-[104px_122px_36px] items-center gap-x-2.5 gap-y-3">
        {phases.map((phase) => (
          <PhaseProgress key={phase.name} phase={phase} />
        ))}
      </div>
    </SurfaceCard>
  );
}

function PhaseProgress({ phase }: { phase: Phase }) {
  return (
    <>
      <span className="text-[12px]">{phase.name}</span>
      <Progress
        value={phase.progress}
        aria-label={`${phase.name} ${phase.progress}% complete`}
        className={cn(
          "block **:data-[slot=progress-track]:h-2 **:data-[slot=progress-track]:bg-track **:data-[slot=progress-indicator]:rounded-full",
          phase.progress >= 100
            ? "**:data-[slot=progress-indicator]:bg-teal-700"
            : "**:data-[slot=progress-indicator]:bg-[#698f93]"
        )}
      />
      <span className="text-right text-[12px]">{phase.progress}%</span>
    </>
  );
}
