import { CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { SurfaceCard } from "@/components/shell/surface-card";
import { formatSar } from "@/lib/data";
import type { earlyEstimate } from "@/lib/new-project";

type Estimate = ReturnType<typeof earlyEstimate>;

export function EstimateCard({ estimate }: { estimate: Estimate }) {
  const difference = estimate.total - estimate.budget;
  const rows = [
    {
      label: `${formatSar(estimate.area)} m² × ${estimate.rate} per m²`,
      value: formatSar(estimate.construction),
    },
    { label: "Extras · external works", value: formatSar(estimate.externalWorks) },
    {
      label: `Contingency ${estimate.contingencyPercent}%`,
      value: formatSar(estimate.contingency),
    },
    { label: "Build time", value: `≈ ${estimate.buildMonths} months` },
    { label: "Handover", value: estimate.handover },
  ];

  return (
    <SurfaceCard
      surface="glass-card"
      role="region"
      aria-labelledby="h-est"
      className="gap-2.5 px-6 py-[22px]"
    >
      <div className="flex items-center justify-between">
        <CardTitle
          id="h-est"
          role="heading"
          aria-level={2}
          className="font-display text-[18px] leading-[1.45] font-normal tracking-[-0.01em] text-ink"
        >
          Early estimate
        </CardTitle>
      </div>
      <div className="flex items-baseline gap-1.5">
        <span className="font-display text-[34px] leading-[1.45] tracking-[-0.01em] text-ink">
          {formatSar(estimate.total)}
        </span>
        <span className="text-[12px] text-ink-muted">SAR</span>
      </div>
      <Progress
        value={estimate.budget ? Math.min((estimate.total / estimate.budget) * 100, 100) : 0}
        aria-label={`Estimate ${formatSar(estimate.total)} against a ${formatSar(estimate.budget)} SAR budget`}
        className="**:data-[slot=progress-indicator]:rounded-full **:data-[slot=progress-indicator]:bg-[linear-gradient(90deg,#284346,#477176)] **:data-[slot=progress-track]:h-2.5 **:data-[slot=progress-track]:bg-track"
      />
      {estimate.budget ? (
        difference > 0 ? (
          <span className="text-[12px] font-semibold text-danger">
            {formatSar(difference)} over the {formatSar(estimate.budget)} budget
          </span>
        ) : (
          <span className="text-[12px] font-semibold text-success">
            {formatSar(-difference)} under the {formatSar(estimate.budget)} budget
          </span>
        )
      ) : null}
      <div className="mt-1 flex flex-col">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex justify-between gap-2.5 border-t border-divider py-2 text-[13px]"
          >
            <span className="text-ink-muted">{row.label}</span>
            <span className="font-display text-ink">{row.value}</span>
          </div>
        ))}
      </div>
    </SurfaceCard>
  );
}
