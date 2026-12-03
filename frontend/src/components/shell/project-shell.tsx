import { cn } from "@/lib/utils";
import { AppHeader } from "./app-header";
import { IconRail, type RailPage } from "./icon-rail";

type ProjectShellProps = {
  current: RailPage;
  projectName: string;
  projectPagesDisabled?: boolean;
  searchPlaceholder?: string;
  children: React.ReactNode;
};

export function ProjectShell({
  current,
  projectName,
  projectPagesDisabled,
  searchPlaceholder,
  children,
}: ProjectShellProps) {
  const chat = current === "chat";

  return (
    <div
      className={cn(
        "relative flex gap-6 p-4",
        chat
          ? "bunyan-backdrop min-h-[max(100svh,1010px)] text-[15px] leading-normal text-[#080A0B]"
          : "bunyan-backdrop-page min-h-svh text-[13px] leading-[1.45] text-ink tabular-nums"
      )}
    >
      <IconRail current={current} projectPagesDisabled={projectPagesDisabled} />
      <div className="flex min-w-0 flex-auto flex-col gap-[18px] pt-1.5">
        <AppHeader
          projectName={projectName}
          searchPlaceholder={searchPlaceholder}
          variant={chat ? "chat" : "setup"}
        />
        {children}
      </div>
    </div>
  );
}
