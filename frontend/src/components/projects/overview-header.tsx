import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { user } from "@/lib/data";

export function OverviewHeader() {
  return (
    <div className="mt-[34px] flex flex-wrap items-end justify-between gap-6">
      <div className="flex flex-col gap-2.5">
        <h1 className="font-display text-[40px] leading-[1.15] font-medium text-[#F5F5F2]">
          Good morning, {user.firstName}.
        </h1>
        <p className="max-w-[460px] text-[15px] text-teal-50">
          A clear view of your builds: where the money is going, what changed this week, and
          what needs you next.
        </p>
      </div>
      <Button
        nativeButton={false}
        render={<Link href="/projects/new" />}
        className="h-11 gap-2 rounded-full border-0 bg-white px-[22px] text-[14px] leading-[normal] font-semibold text-teal-700 hover:bg-white/90 dark:bg-[#20262a] dark:text-[#f5f5f2] dark:hover:bg-[#2a3134]"
      >
        <Plus aria-hidden className="size-[15px]" strokeWidth={2.2} />
        New project
      </Button>
    </div>
  );
}
