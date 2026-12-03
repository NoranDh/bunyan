import { CardTitle } from "@/components/ui/card";
import { SurfaceCard } from "@/components/shell/surface-card";
import { countProjects, stages, type Project } from "@/lib/data";
import { cn } from "@/lib/utils";

export function StagesCard({ projects }: { projects: Project[] }) {
  const stageCounts = stages.map((stage) => ({ ...stage, count: countProjects(projects, stage.statuses) }));

  return (
    <SurfaceCard surface="glass" className="gap-3.5 px-[22px] py-5">
      <div className="flex items-start justify-between">
        <div>
          <CardTitle className="block font-sans text-[15px] leading-normal font-semibold text-foreground">
            Projects by stage
          </CardTitle>
          <span className="text-[12px] text-muted-foreground">Where each build is right now</span>
        </div>
        <span className="font-display text-[34px] leading-none font-medium text-foreground">
          {projects.length}{" "}
          <span className="font-sans text-[13px] font-normal text-muted-foreground">projects</span>
        </span>
      </div>

      <div aria-hidden className="flex h-[34px] gap-[3px]">
        {stageCounts.map((stage) => (
          <div
            key={stage.name}
            className={cn("rounded-[6px]", stage.swatch)}
            style={{ flexGrow: stage.count }}
          />
        ))}
      </div>

      <div className="flex grow flex-col justify-between">
        {stageCounts.map((stage) => (
          <div
            key={stage.name}
            className="grid grid-cols-[12px_minmax(0,1fr)_auto] items-center gap-3 border-t border-divider-v1 py-3"
          >
            <span className={cn("size-3 rounded-[3px]", stage.swatch)} />
            <div className="min-w-0">
              <b className="block text-[14px] font-semibold text-foreground">{stage.name}</b>
              <span className="text-[11px] text-muted-foreground">{stage.description}</span>
            </div>
            <span className="font-display text-[18px] font-medium text-foreground">{stage.count}</span>
          </div>
        ))}
      </div>
    </SurfaceCard>
  );
}
