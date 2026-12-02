import { BudgetCard } from "@/components/projects/budget-card";
import { NeedsInputCard } from "@/components/projects/needs-input-card";
import { OverviewHeader } from "@/components/projects/overview-header";
import { ProjectsCard } from "@/components/projects/projects-card";
import { StagesCard } from "@/components/projects/stages-card";
import { StatCard } from "@/components/projects/stat-card";
import { OverviewShell } from "@/components/shell/overview-shell";
import { countProjects, formatSar, projects, spending } from "@/lib/data";

export default function Home() {
  const needsInput = projects.find((project) => project.status === "collecting-info");

  return (
    <OverviewShell>
      <OverviewHeader />
      <div className="mt-[30px] grid grid-cols-1 gap-[18px] lg:grid-cols-3">
        <StatCard
          title={spending.label}
          prefix="SAR"
          value={formatSar(spending.amount)}
          caption={spending.period}
        />
        <StatCard
          title="Active projects"
          value={String(countProjects(["active"]))}
          caption={`of ${projects.length} in total`}
        />
        {needsInput ? <NeedsInputCard project={needsInput} /> : null}
      </div>
      <div className="mt-[18px] grid grow grid-cols-1 gap-[18px] lg:grid-cols-3">
        <BudgetCard />
        <ProjectsCard />
        <StagesCard />
      </div>
    </OverviewShell>
  );
}
