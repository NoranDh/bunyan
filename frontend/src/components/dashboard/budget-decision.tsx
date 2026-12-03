"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { postJson } from "@/lib/api";
import { formatSar } from "@/lib/data";

/** The owner accepts the proposed budget, or asks for a cheaper option (POST .../budget/accept|reject). */
export function BudgetDecision({ projectId, proposed }: { projectId: string; proposed: number }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  const decide = async (choice: "accept" | "reject") => {
    setBusy(true);
    setError(undefined);
    try {
      await postJson(`/projects/${encodeURIComponent(projectId)}/budget/${choice}`, {});
      startTransition(() => router.refresh());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't save the decision.");
    } finally {
      setBusy(false);
    }
  };

  const disabled = busy || pending;

  return (
    <span className="flex flex-wrap items-center gap-2 text-[12px] text-white/84">
      <span>Proposed budget SAR {formatSar(proposed)}</span>
      <Button
        disabled={disabled}
        onClick={() => decide("accept")}
        className="h-auto rounded-full border-0 bg-white px-3 py-1 text-[12px] font-semibold text-teal-800 hover:bg-white/90 dark:bg-[#87a3a6] dark:text-[#080a0b]"
      >
        Accept
      </Button>
      <Button
        disabled={disabled}
        variant="outline"
        onClick={() => decide("reject")}
        className="h-auto rounded-full border-white/60 bg-transparent px-3 py-1 text-[12px] font-semibold text-white hover:bg-white/10 hover:text-white dark:border-white/20 dark:bg-transparent"
      >
        Find a cheaper option
      </Button>
      {error ? <span role="alert">{error}</span> : null}
    </span>
  );
}
