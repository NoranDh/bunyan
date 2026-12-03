import Link from "next/link";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { CardTitle } from "@/components/ui/card";
import { Progress, ProgressValue } from "@/components/ui/progress";
import { SurfaceCard } from "@/components/shell/surface-card";
import type { Project, ProjectStatus } from "@/lib/data";
import { cn } from "@/lib/utils";

const statusBadge: Record<ProjectStatus, { label: string; className: string }> = {
  "collecting-info": { label: "Collecting info", className: "bg-warning-bg text-warning" },
  active: { label: "Active", className: "bg-teal-50 text-teal-700 dark:bg-teal-900 dark:text-[#c2d3d4]" },
  planning: { label: "Planning", className: "bg-info-bg text-info" },
  done: { label: "Done", className: "bg-success-bg text-[#2F6146] dark:text-success" },
};

export function ProjectsCard({ projects }: { projects: Project[] }) {
  return (
    <SurfaceCard surface="glass" className="gap-1.5 px-[22px] py-5">
      <div className="mb-1.5 flex items-center justify-between">
        <CardTitle className="font-sans text-[15px] leading-normal font-semibold text-foreground">
          Your projects
        </CardTitle>
      </div>
      {projects.map((project) => {
        const badge = statusBadge[project.status];
        return (
          <div
            key={project.id}
            className="relative grid grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-3 border-t border-divider-v1 py-[9px]"
          >
            <Avatar className="size-10 after:hidden">
              <AvatarFallback className="bg-[linear-gradient(145deg,#577F84,#375A5E)] font-display text-[12px] font-semibold text-[#F5F5F2]">
                {project.initials}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <Link
                href={project.href}
                className="text-[14px] font-semibold text-foreground no-underline hover:text-foreground"
              >
                {project.name}
                <span aria-hidden className="absolute inset-0" />
              </Link>
              <span className="block truncate text-[11px] text-muted-foreground">
                {project.description} · {project.date}
              </span>
              <Progress
                value={project.progress}
                locale="en-US"
                aria-label={`${project.name} progress`}
                className={cn(
                  "mt-1.5 flex-nowrap items-center gap-2",
                  "**:data-[slot=progress-track]:h-[5px] **:data-[slot=progress-track]:flex-1 **:data-[slot=progress-track]:bg-track-v1",
                  "**:data-[slot=progress-indicator]:rounded-full",
                  project.status === "done"
                    ? "**:data-[slot=progress-indicator]:bg-teal-700 dark:**:data-[slot=progress-indicator]:bg-[#87a3a6]"
                    : "**:data-[slot=progress-indicator]:bg-teal-500"
                )}
              >
                <ProgressValue className="order-last ml-0 min-w-[30px] text-right font-display text-[11px] leading-[normal] font-medium normal-nums text-muted-foreground" />
              </Progress>
            </div>
            <Badge
              className={cn(
                "h-auto rounded-full border-0 px-2.5 py-[3px] text-[12px] leading-normal font-semibold",
                badge.className
              )}
            >
              {badge.label}
            </Badge>
          </div>
        );
      })}
    </SurfaceCard>
  );
}
