import { CardTitle } from "@/components/ui/card";
import { SurfaceCard } from "@/components/shell/surface-card";
import { budgetShare, formatMillions, type BudgetCategory } from "@/lib/data";
import { cn } from "@/lib/utils";

const BAR_SEGMENTS = 24;
const BAR_FULL_AT_SHARE = 64;

function SegmentedBar({ share }: { share: number }) {
  const filled = Math.round((share * BAR_SEGMENTS) / BAR_FULL_AT_SHARE);
  return (
    <div aria-hidden className="flex gap-0.5">
      {Array.from({ length: BAR_SEGMENTS }, (_, index) => (
        <span
          key={index}
          className={cn(
            "h-4 w-1 rounded-[2px]",
            index < filled ? "bg-teal-700 dark:bg-[#87a3a6]" : "bg-[#D7DEDF] dark:bg-[#2a3134]"
          )}
        />
      ))}
    </div>
  );
}

export function BudgetCard({ categories }: { categories: BudgetCategory[] }) {
  return (
    <SurfaceCard surface="glass" className="gap-1.5 px-[22px] py-5">
      <div className="mb-1.5 flex items-start justify-between">
        <CardTitle className="font-sans text-[15px] leading-normal font-semibold text-foreground">
          Where the budget goes
        </CardTitle>
      </div>
      {categories.map((category) => {
        const share = budgetShare(categories, category);
        return (
          <div
            key={category.name}
            className="grid grid-cols-[minmax(0,1fr)_auto_36px] items-center gap-3 border-t border-divider-v1 py-3"
          >
            <div className="min-w-0">
              <b className="block text-[14px] font-semibold text-foreground">{category.name}</b>
              <span className="text-[11px] text-muted-foreground">
                {category.detail} · {formatMillions(category.amount)}
              </span>
            </div>
            <SegmentedBar share={share} />
            <span className="text-right text-[13px] font-semibold text-foreground">
              {share}%
            </span>
          </div>
        );
      })}
    </SurfaceCard>
  );
}
