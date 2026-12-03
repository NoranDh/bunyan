import { BudgetDecision } from "@/components/dashboard/budget-decision";
import {
  BudgetByPhaseCard,
  BudgetCard,
  ComingUpCard,
  DashboardTitle,
  DelaysCard,
  ForecastCard,
  ProgressCard,
} from "@/components/dashboard/dashboard-cards";
import {
  ShareDialogRoot,
  ShareHeaderButton,
  ShareRailButton,
} from "@/components/dashboard/share-dialog";
import { BackendError } from "@/components/shell/backend-error";
import { ProjectShell } from "@/components/shell/project-shell";
import { buildDashboardView } from "@/lib/dashboard";
import { loadCurrentProject } from "@/lib/project";
import { ChangeLogCard, CostControlCard } from "@/components/dashboard/tracking-cards";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Dashboard · Bunyan",
};

export default async function DashboardPage() {
  const result = await loadCurrentProject();
  if (!result.ok) {
    return (
      <ProjectShell current="dashboard" projectName="No project" searchPlaceholder="Search tasks, materials, dates…">
        <BackendError message={result.message} />
      </ProjectShell>
    );
  }

  const dashboard = buildDashboardView(result.bundle);

  return (
    <ShareDialogRoot progress={dashboard.overallProgress} handover={dashboard.forecast.handover}>
      <ProjectShell
        current="dashboard"
        projectName={dashboard.projectName}
        searchPlaceholder="Search tasks, materials, dates…"
        railAction={<ShareRailButton />}
        headerActions={<ShareHeaderButton />}
      >
        <DashboardTitle
          data={dashboard}
          action={
            dashboard.budgetStatus === "proposed" ? (
              <BudgetDecision projectId={dashboard.projectId} proposed={dashboard.proposedBudget} />
            ) : null
          }
        />
        <div className="flex flex-col items-start gap-5 xl:flex-row">
          <div className="flex w-full min-w-0 flex-1 flex-col gap-5">
            <div className="flex flex-wrap items-stretch gap-4">
              <BudgetCard budget={dashboard.budget} spent={dashboard.spent} />
              <ForecastCard forecast={dashboard.forecast} />
            </div>
            <CostControlCard
              projectId={dashboard.projectId}
              money={dashboard.money}
              payments={dashboard.payments}
              commitments={dashboard.commitments}
              month={dashboard.month}
            />
            <BudgetByPhaseCard phases={dashboard.phases} />
            <ComingUpCard items={dashboard.comingUp} />
            <ChangeLogCard
              projectId={dashboard.projectId}
              changes={dashboard.changes}
              taskOptions={dashboard.taskOptions}
              month={dashboard.month}
            />
            <div className="text-[11px] leading-4 tracking-[0.66px] text-[#3F4649] uppercase dark:text-[#a3aaad]">
              Estimate — requires review by a licensed engineering office · amounts excl. VAT
            </div>
          </div>
          <div className="flex w-full flex-col gap-5 xl:w-[330px] xl:flex-none">
            <DelaysCard delays={dashboard.delays} />
            <ProgressCard phases={dashboard.phases} overall={dashboard.overallProgress} />
          </div>
        </div>
      </ProjectShell>
    </ShareDialogRoot>
  );
}
