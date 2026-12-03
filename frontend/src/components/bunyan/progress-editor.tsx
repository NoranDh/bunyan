"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { patchJson } from "@/lib/api";
import { cn } from "@/lib/utils";

const QUICK = [0, 25, 50, 75, 100];

/**
 * The % pill on a Schedule row. With a live project it opens a small editor that saves the
 * task's progress to the backend (PATCH /projects/{id}/tasks/{task_id}); the page then reloads
 * its data, so bars, flags, the overall % and the dashboard all follow.
 */
export function ProgressEditor({
  projectId,
  taskId,
  taskName,
  pct,
  pillProps,
}: {
  projectId?: string | null;
  taskId?: string | null;
  taskName: string;
  pct: number;
  /** The pill's style and class from the page (sx() output), so it looks the same as before. */
  pillProps: { style?: React.CSSProperties; className?: string };
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(pct);
  const [saving, setSaving] = useState(false);
  const [refreshing, startTransition] = useTransition();
  const [error, setError] = useState<string>();

  if (!projectId || !taskId) {
    return <span {...pillProps}>{pct}%</span>;
  }

  const save = async () => {
    setSaving(true);
    setError(undefined);
    try {
      await patchJson(`/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}`, {
        percent_complete: value,
      });
      setOpen(false);
      startTransition(() => router.refresh());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't save the progress.");
    } finally {
      setSaving(false);
    }
  };

  const busy = saving || refreshing;

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) {
          setValue(pct);
          setError(undefined);
        }
      }}
    >
      <PopoverTrigger
        render={
          <button
            type="button"
            aria-label={`${taskName}: ${pct}% complete. Update progress`}
            title="Update progress"
            {...pillProps}
            className={cn(pillProps.className, "cursor-pointer hover:brightness-95", busy && "opacity-60")}
          />
        }
      >
        {pct}%
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={6}
        className="w-[280px] gap-3 rounded-[18px] border-[1.5px] border-[#d6dfdf] bg-white p-4 text-[13px] text-ink shadow-[0_18px_40px_rgba(23,42,44,0.18)] ring-0 dark:border-[#2e3538] dark:bg-[#20262a] dark:text-[#f5f5f2]"
      >
        <div className="flex flex-col gap-0.5">
          <span className="text-[11px] font-semibold tracking-[0.04em] text-[#5F676A] uppercase dark:text-[#a3aaad]">
            Update progress
          </span>
          <span className="font-semibold leading-[1.35]">{taskName}</span>
        </div>
        <div className="flex items-baseline justify-between">
          <span className="font-display text-[28px] leading-none">{value}%</span>
          <span className="text-[12px] text-[#5F676A] dark:text-[#a3aaad]">was {pct}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={value}
          onChange={(e) => setValue(Number(e.target.value))}
          aria-label="Percent complete"
          className="w-full accent-[#284346] dark:accent-[#87a3a6]"
        />
        <div className="flex gap-1.5" role="group" aria-label="Quick values">
          {QUICK.map((q) => (
            <button
              key={q}
              type="button"
              aria-pressed={value === q}
              onClick={() => setValue(q)}
              className={cn(
                "flex-1 rounded-full border-[1.5px] py-1 text-[12px] font-semibold",
                value === q
                  ? "border-[#1D3336] bg-[#1D3336] text-white dark:border-[#87a3a6] dark:bg-[#87a3a6] dark:text-[#080a0b]"
                  : "border-[#BDBDB9] bg-transparent hover:border-[#8A8F92] dark:border-[#2e3538]"
              )}
            >
              {q === 100 ? "Done" : `${q}%`}
            </button>
          ))}
        </div>
        {error ? (
          <p role="alert" className="text-[12px] text-[#b4443a] dark:text-[#eb8c82]">
            {error}
          </p>
        ) : null}
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-full border-[1.5px] border-[#BDBDB9] px-3.5 py-1.5 text-[12px] font-semibold hover:border-[#8A8F92] dark:border-[#2e3538]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={save}
            disabled={busy || value === pct}
            className="rounded-full bg-teal-800 px-4 py-1.5 text-[12px] font-semibold text-white hover:bg-teal-900 disabled:opacity-50 dark:bg-[#87a3a6] dark:text-[#080a0b]"
          >
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
