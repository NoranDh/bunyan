import { BudgetCard } from "@/components/projects/budget-card";
import { NeedsInputCard } from "@/components/projects/needs-input-card";
import { OverviewHeader } from "@/components/projects/overview-header";
import { ProjectsCard } from "@/components/projects/projects-card";
import { StagesCard } from "@/components/projects/stages-card";
import { StatCard } from "@/components/projects/stat-card";
import { BackendError } from "@/components/shell/backend-error";
import { OverviewShell } from "@/components/shell/overview-shell";
import { ApiError } from "@/lib/api";
import { countProjects, formatSar } from "@/lib/data";
import { loadHome, type HomeData } from "@/lib/home";

export const dynamic = "force-dynamic";

export default async function Home() {
  let data: HomeData;
  try {
    data = await loadHome();
  } catch (error) {
    return (
      <OverviewShell>
        <OverviewHeader />
        <BackendError message={error instanceof ApiError ? error.message : undefined} />
      </OverviewShell>
    );
  }

  const { projects, needsDecision } = data;

  return (
    <OverviewShell>
      <OverviewHeader />
      <div className="mt-[30px] grid grid-cols-1 gap-[18px] lg:grid-cols-3">
        <StatCard
          title="Paid so far"
          prefix="SAR"
          value={formatSar(data.paidSar)}
          caption={`Across ${projects.length} ${projects.length === 1 ? "project" : "projects"}`}
        />
        <StatCard
          title="Active projects"
          value={String(countProjects(projects, ["active"]))}
          caption={`of ${projects.length} in total`}
        />
        {needsDecision ? (
          <NeedsInputCard
            title={`${needsDecision.name} needs your input.`}
            body={`Its proposed budget of SAR ${formatSar(needsDecision.proposedBudgetSar)} is waiting for you to accept it.`}
            action="Open project"
            href={needsDecision.href}
          />
        ) : (
          <NeedsInputCard
            title="Planning a new build?"
            body="Describe the villa to Bunyan's assistant and it will pick up the details."
            action="Start chat"
            href="/chat"
          />
        )}
      </div>
      <div className="mt-[18px] grid grow grid-cols-1 gap-[18px] lg:grid-cols-3">
        <BudgetCard categories={data.budgetCategories} />
        <ProjectsCard projects={projects} />
        <StagesCard projects={projects} />
      </div>
    </OverviewShell>
  );
}
