"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { postJson } from "@/lib/api";

/**
 * To-do header button. While the project's budget is only proposed, it approves the plan
 * (POST /projects/{id}/budget/accept, which moves the project from Planning to In progress)
 * and opens Schedule. Once the plan is approved, or with the sample data, it just opens Schedule.
 */
export function ApprovePlanButton({
  projectId,
  budgetStatus,
  count,
  href,
  className,
}: {
  projectId?: string | null;
  budgetStatus?: "proposed" | "accepted" | null;
  count: number;
  href: string;
  className: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  if (!projectId || budgetStatus !== "proposed") {
    return (
      <Link className={className} href={href}>
        {budgetStatus === "accepted" ? (
          <>
            <span aria-hidden className="mr-[6px] text-[#3e7a57]">
              ✓
            </span>
            Plan approved · open schedule
          </>
        ) : (
          `Approve & send to schedule (${count})`
        )}
      </Link>
    );
  }

  const approve = async () => {
    setBusy(true);
    setError(undefined);
    try {
      await postJson(`/projects/${encodeURIComponent(projectId)}/budget/accept`, {});
      router.push(href);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't approve the plan.");
      setBusy(false);
    }
  };

  return (
    <span className="relative inline-flex">
      <button
        type="button"
        onClick={approve}
        disabled={busy}
        className={`${className} cursor-pointer border-0 disabled:opacity-70`}
      >
        {busy ? "Approving…" : `Approve & send to schedule (${count})`}
      </button>
      {error ? (
        <span
          role="alert"
          className="absolute top-[calc(100%+6px)] right-0 z-20 w-max max-w-[280px] rounded-[12px] bg-white px-3 py-2 text-[12px] text-[#b4443a] shadow-[0_6px_18px_rgba(23,42,44,0.18)]"
        >
          {error}
        </span>
      ) : null}
    </span>
  );
}
