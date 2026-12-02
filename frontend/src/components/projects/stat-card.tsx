import { CardTitle } from "@/components/ui/card";
import { SurfaceCard } from "@/components/shell/surface-card";

type StatCardProps = {
  title: string;
  value: string;
  prefix?: string;
  caption: string;
};

export function StatCard({ title, value, prefix, caption }: StatCardProps) {
  return (
    <SurfaceCard surface="glass" className="gap-3.5 px-[22px] py-5">
      <CardTitle className="font-sans text-[14px] leading-normal font-medium text-foreground">
        {title}
      </CardTitle>
      <div className="grow" />
      <span className="font-display text-[52px] leading-none font-medium whitespace-nowrap text-foreground tabular-nums">
        {prefix ? <span className="text-[18px] text-muted-foreground">{prefix} </span> : null}
        {value}
      </span>
      <div className="text-[13px] text-muted-foreground">{caption}</div>
    </SurfaceCard>
  );
}
