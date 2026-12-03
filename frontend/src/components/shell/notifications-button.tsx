"use client";

import { BellIcon } from "./shell-icons";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { ProjectNotification } from "@/lib/api";
import { formatSar } from "@/lib/data";

/** A short English title from the notification's kind and facts; the Arabic text is the backend's. */
function title(n: ProjectNotification) {
  const f = n.facts ?? {};
  switch (n.kind) {
    case "inspection_approved":
      return `Inspection ${f.inspection_id ?? ""} approved`.replace(/\s+/g, " ");
    case "inspection_rejected":
      return `Inspection ${f.inspection_id ?? ""} rejected`.replace(/\s+/g, " ");
    case "change_approved":
      return typeof f.title === "string" ? `Change approved: ${f.title}` : "Change approved";
    default:
      return n.kind.replace(/_/g, " ");
  }
}

function detail(n: ProjectNotification) {
  const f = n.facts ?? {};
  const parts: string[] = [];
  if (typeof f.cost_sar === "number" && f.cost_sar) parts.push(`SAR ${formatSar(f.cost_sar)}`);
  if (typeof f.days === "number" && f.days) parts.push(`${f.days > 0 ? "+" : ""}${f.days} days`);
  return parts.join(" · ");
}

export function NotificationsButton({
  notifications,
  error,
}: {
  notifications: ProjectNotification[];
  error?: string | null;
}) {
  const count = notifications.length;

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant="secondary"
            aria-label={count ? `Notifications (${count})` : "Notifications"}
            className="relative size-[46px] rounded-full border-[1.5px] border-[#d3d5d5] bg-teal-50 bg-clip-border text-teal-700 hover:bg-[#cddcdd] dark:border-[#2e3538] dark:bg-teal-900 dark:text-[#c2d3d4] dark:hover:bg-[#21393c]"
          />
        }
      >
        <BellIcon className="size-[18px]" />
        {count ? (
          <span
            aria-hidden
            className="absolute -top-0.5 -right-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#96603a] px-1 text-[10px] leading-none font-semibold text-white"
          >
            {count}
          </span>
        ) : null}
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-[360px] gap-0 rounded-[18px] border-[1.5px] border-[#d6dfdf] bg-white p-0 text-[13px] text-ink shadow-[0_18px_40px_rgba(23,42,44,0.18)] ring-0 dark:border-[#2e3538] dark:bg-[#20262a] dark:text-[#f5f5f2]"
      >
        <div className="flex items-center justify-between border-b border-[#e0e8e8] px-4 py-3 dark:border-[#2e3538]">
          <span className="font-display text-[15px] font-medium">Notifications</span>
          <span className="text-[12px] text-ink-muted dark:text-[#a3aaad]">{count ? `${count} updates` : ""}</span>
        </div>
        <div className="flex max-h-[380px] flex-col overflow-y-auto">
          {error ? (
            <p className="px-4 py-5 text-ink-muted dark:text-[#a3aaad]">{error}</p>
          ) : !count ? (
            <p className="px-4 py-5 text-ink-muted dark:text-[#a3aaad]">No notifications yet.</p>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className="flex flex-col gap-1 border-b border-[#eef2f2] px-4 py-3 last:border-b-0 dark:border-[#2a3134]"
              >
                <span className="font-semibold leading-[1.35]">{title(n)}</span>
                {detail(n) ? (
                  <span className="text-[12px] text-ink-muted dark:text-[#a3aaad]">{detail(n)}</span>
                ) : null}
                <p dir="rtl" lang="ar" className="text-right text-[13px] leading-[1.6] text-[#3A3F42] dark:text-[#c2d3d4]">
                  {n.text_ar}
                </p>
              </div>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
