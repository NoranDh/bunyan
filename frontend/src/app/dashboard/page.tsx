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
import { ProjectShell } from "@/components/shell/project-shell";
import { dashboard } from "@/lib/dashboard";

export const metadata = {
  title: `${dashboard.projectName} dashboard · Bunyan`,
};

export default function DashboardPage() {
  return (
    <ShareDialogRoot url={dashboard.share.url} progress={dashboard.overallProgress}>
      <ProjectShell
        current="dashboard"
        projectName={dashboard.projectName}
        searchPlaceholder="Search tasks, materials, dates…"
        railAction={<ShareRailButton />}
        headerActions={<ShareHeaderButton />}
      >
        <DashboardTitle data={dashboard} />
        <div className="flex flex-col items-start gap-5 xl:flex-row">
          <div className="flex w-full min-w-0 flex-1 flex-col gap-5">
            <div className="flex flex-wrap items-stretch gap-4">
              <BudgetCard budget={dashboard.budget} spent={dashboard.spent} />
              <ForecastCard forecast={dashboard.forecast} />
            </div>
            <BudgetByPhaseCard phases={dashboard.phases} />
            <ComingUpCard items={dashboard.comingUp} />
            <div className="text-[11px] leading-4 tracking-[0.66px] text-[#3F4649] uppercase dark:text-[#a3aaad]">
              Click a tile to open its source page · estimate updates live when inputs change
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
