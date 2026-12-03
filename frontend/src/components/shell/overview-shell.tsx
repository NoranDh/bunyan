import { OverviewTopBar } from "./overview-top-bar";

export function OverviewShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="bunyan-backdrop dark:bunyan-backdrop-dark flex min-h-[max(100svh,1010px)] flex-col px-4 pt-7 pb-9 text-[15px] leading-normal text-foreground md:px-10">
      <OverviewTopBar />
      {children}
    </div>
  );
}
