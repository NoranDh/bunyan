import { AppHeader } from "./app-header";
import { IconRail } from "./icon-rail";

type ProjectShellProps = {
  current: "all-projects" | "new-project";
  projectName: string;
  projectPagesDisabled?: boolean;
  children: React.ReactNode;
};

export function ProjectShell({
  current,
  projectName,
  projectPagesDisabled,
  children,
}: ProjectShellProps) {
  return (
    <div className="bunyan-backdrop-page relative flex min-h-svh gap-6 p-4 text-[13px] leading-[1.45] text-ink tabular-nums">
      <IconRail current={current} projectPagesDisabled={projectPagesDisabled} />
      <div className="flex min-w-0 flex-auto flex-col gap-[18px] pt-1.5">
        <AppHeader projectName={projectName} />
        {children}
      </div>
    </div>
  );
}
