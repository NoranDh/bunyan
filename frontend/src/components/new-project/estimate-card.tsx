import { CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { SurfaceCard } from "@/components/shell/surface-card";
import type { Estimate } from "@/lib/api";
import { formatSar } from "@/lib/data";
import { cn } from "@/lib/utils";

type EstimateCardProps = {
  /** The engine's estimate for the current details; null until the needed fields are filled. */
  estimate: Estimate | null;
  error?: string;
  loading?: boolean;
  handover: string;
};

const pct = (fraction: number) => `${Math.round(fraction * 100)}%`;

export function EstimateCard({ estimate, error, loading, handover }: EstimateCardProps) {
  const rows = estimate
    ? [
        {
          label: `${formatSar(estimate.project.built_up_area_m2)} m² × ${formatSar(estimate.cost_per_m2_excl_vat_sar)} per m²`,
          value: formatSar(estimate.subtotal_excl_vat_sar),
        },
        { label: `Of which contingency ${pct(estimate.contingency_pct)}`, value: formatSar(estimate.contingency_sar) },
        { label: `VAT ${pct(estimate.vat_pct)}`, value: formatSar(estimate.vat_sar) },
        { label: "Permits, surveys & fees", value: formatSar(estimate.allowances_total_sar) },
        { label: "Proposed budget", value: formatSar(estimate.proposed_budget_sar) },
        { label: "Build time", value: `≈ ${estimate.project.duration_months ?? 12} months` },
        { label: "Handover", value: handover },
      ]
    : [];

  return (
    <SurfaceCard
      surface="glass-card"
      role="region"
      aria-labelledby="h-est"
      aria-busy={loading || undefined}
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
      <div className={cn("flex items-baseline gap-1.5 transition-opacity", loading && "opacity-60")}>
        <span className="font-display text-[34px] leading-[1.45] tracking-[-0.01em] text-ink">
          {estimate ? formatSar(estimate.total_incl_vat_sar) : "—"}
        </span>
        <span className="text-[12px] text-ink-muted">SAR incl. VAT</span>
      </div>
      {estimate ? (
        <>
          <Progress
            value={Math.min((estimate.total_incl_vat_sar / estimate.proposed_budget_sar) * 100, 100)}
            aria-label={`Construction is ${pct(estimate.total_incl_vat_sar / estimate.proposed_budget_sar)} of the proposed budget`}
            className="**:data-[slot=progress-indicator]:rounded-full **:data-[slot=progress-indicator]:bg-[linear-gradient(90deg,#284346,#477176)] **:data-[slot=progress-track]:h-2.5 **:data-[slot=progress-track]:bg-track"
          />
          <span className="text-[12px] font-semibold text-ink-muted">
            Construction is {pct(estimate.total_incl_vat_sar / estimate.proposed_budget_sar)} of the proposed budget
          </span>
        </>
      ) : null}
      {error ? (
        <span role="alert" className="text-[12px] font-semibold text-danger">
          {error}
        </span>
      ) : !estimate ? (
        <span className="text-[12px] text-ink-muted">Add the plot area and city to see the estimate.</span>
      ) : null}
      {estimate?.warnings.map((warning) => (
        <span key={warning} className="text-[12px] font-semibold text-warning">
          {warning}
        </span>
      ))}
      {rows.length ? (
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
      ) : null}
      {estimate ? (
        <span className="text-[11px] leading-4 text-ink-muted">
          Estimate — requires review by a licensed engineering office
        </span>
      ) : null}
    </SurfaceCard>
  );
}
