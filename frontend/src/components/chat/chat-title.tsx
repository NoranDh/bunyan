import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export function ChatTitle() {
  return (
    <div className="flex items-end justify-between gap-6">
      <div className="flex flex-col gap-2">
        <Link
          href="/"
          className="inline-flex w-max items-center gap-1.5 text-[13px] leading-[normal] font-medium text-teal-50 no-underline hover:text-white"
        >
          <ChevronLeft aria-hidden className="size-[15px] flex-none" strokeWidth={2} />
          All projects
        </Link>
        <div className="flex items-center gap-3.5">
          <h1 className="font-display text-[40px] leading-[1.15] font-medium text-[#F5F5F2]">
            New project
          </h1>
        </div>
        <p className="text-[15px] text-teal-50">
          Tell the assistant about the house. It builds the to-do list, materials and schedule from
          what you share.
        </p>
      </div>
    </div>
  );
}
