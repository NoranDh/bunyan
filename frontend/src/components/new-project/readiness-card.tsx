import { Button } from "@/components/ui/button";
import { CardTitle } from "@/components/ui/card";
import { SurfaceCard } from "@/components/shell/surface-card";
import { cn } from "@/lib/utils";

export type ReadinessItem = {
  label: string;
  section: string;
  targetId: string;
};

type ReadinessCardProps = {
  items: ReadinessItem[];
  /** The engine accepted the details (no 422), so the project can be saved. */
  canBuild: boolean;
  building: boolean;
  error?: string;
  onBuild: () => void;
};

export function ReadinessCard({ items, canBuild, building, error, onBuild }: ReadinessCardProps) {
  const remaining = items.length;
  const ready = remaining === 0 && canBuild;

  return (
    <SurfaceCard surface="highlight" className="gap-3 p-[22px]">
      <CardTitle
        role="heading"
        aria-level={2}
        className="font-display text-[22px] leading-[1.3] font-normal"
      >
        Before Bunyan can build
      </CardTitle>
      <span className="-mt-1.5 text-[12px] text-white/84">
        {remaining === 0
          ? "Everything needed is here"
          : `${remaining} ${remaining === 1 ? "thing" : "things"} still needed`}
      </span>
      {items.map((item) => (
        <Button
          key={item.targetId}
          nativeButton={false}
          render={<a href={`#${item.targetId}`} />}
          className="h-auto justify-between gap-2.5 rounded-[12px] border-0 bg-white px-3.5 py-[11px] text-[13px] leading-[1.45] font-normal text-teal-800 hover:bg-white/90 dark:bg-[#20262a] dark:text-[#f5f5f2] dark:hover:bg-[#2a3134] dark:hover:text-[#f5f5f2]"
        >
          <span>{item.label}</span>
          <span className="text-[12px] text-ink-muted">{item.section}</span>
        </Button>
      ))}
      <Button
        disabled={!ready || building}
        onClick={onBuild}
        className={cn(
          "mt-1 h-auto min-h-12 rounded-full border-0 text-[14px] leading-[normal] font-semibold normal-nums disabled:opacity-100",
          ready
            ? "bg-white text-teal-800 hover:bg-white/90 dark:bg-[#20262a] dark:text-[#f5f5f2] dark:hover:bg-[#2a3134] dark:hover:text-[#f5f5f2]"
            : "bg-white/16 text-white/75"
        )}
      >
        {building
          ? "Building project…"
          : ready
            ? "Build project"
            : remaining
              ? `Build project · ${remaining} to go`
              : "Waiting for the estimate"}
      </Button>
      {error ? (
        <span role="alert" className="text-[12px] font-semibold text-white">
          {error}
        </span>
      ) : null}
    </SurfaceCard>
  );
}
