"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { postJson, type Estimate, type ProjectRecord } from "@/lib/api";
import {
  formatFileSize,
  handoverLabel,
  toProjectInput,
  initialDetails,
  initialDocuments,
  requiredFields,
  type HouseDetails,
  type ProjectDocument,
} from "@/lib/new-project";
import { DocumentsCard } from "./documents-card";
import { EstimateCard } from "./estimate-card";
import { HouseDetailsCard } from "./house-details-card";
import { ReadinessCard, type ReadinessItem } from "./readiness-card";

type EstimateState = { key: string; estimate?: Estimate; error?: string };

export function NewProjectForm({ projectName }: { projectName: string }) {
  const router = useRouter();
  const [details, setDetails] = useState<HouseDetails>(initialDetails);
  const [documents, setDocuments] = useState<ProjectDocument[]>(initialDocuments);

  // Live estimate from the backend engine, refreshed shortly after the details stop changing.
  const input = useMemo(() => toProjectInput(details), [details]);
  const inputKey = input ? JSON.stringify(input) : "";
  const [result, setResult] = useState<EstimateState>({ key: "" });

  useEffect(() => {
    if (!inputKey) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      postJson<Estimate>("/estimate", JSON.parse(inputKey), { signal: controller.signal })
        .then((estimate) => setResult({ key: inputKey, estimate }))
        .catch((error: Error) => {
          if (!controller.signal.aborted) setResult({ key: inputKey, error: error.message });
        });
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [inputKey]);

  const current = inputKey && result.key === inputKey ? result : null;
  const loading = Boolean(inputKey) && !current;
  // Keep showing the last good estimate while a new one loads.
  const [lastEstimate, setLastEstimate] = useState<Estimate | null>(null);
  if (current?.estimate && current.estimate !== lastEstimate) setLastEstimate(current.estimate);
  const shownEstimate = inputKey ? (current ? (current.estimate ?? null) : lastEstimate) : null;

  const [building, setBuilding] = useState(false);
  const [buildError, setBuildError] = useState<string>();

  const buildProject = async () => {
    if (!input) return;
    setBuilding(true);
    setBuildError(undefined);
    try {
      const record = await postJson<ProjectRecord>("/projects", { name: projectName, input });
      router.push(`/projects/${encodeURIComponent(record.id)}/open`);
    } catch (error) {
      setBuildError(error instanceof Error ? error.message : "Couldn't create the project.");
      setBuilding(false);
    }
  };

  const updateDetails = (patch: Partial<HouseDetails>) =>
    setDetails((current) => ({ ...current, ...patch }));

  const attachFiles = (files: File[], documentId?: string) => {
    if (files.length === 0) return;
    setDocuments((current) => {
      const next = [...current];
      const queue = [...files];
      const targets = documentId
        ? [documentId]
        : next.filter((doc) => doc.state.status === "missing").map((doc) => doc.id);
      for (const id of targets) {
        const file = queue.shift();
        if (!file) break;
        const index = next.findIndex((doc) => doc.id === id);
        next[index] = {
          ...next[index],
          state: { status: "uploaded", fileName: file.name, size: formatFileSize(file.size) },
        };
      }
      return next;
    });
  };

  const removeFile = (documentId: string) =>
    setDocuments((current) =>
      current.map((doc) => (doc.id === documentId ? { ...doc, state: { status: "missing" } } : doc))
    );

  const readiness: ReadinessItem[] = [
    ...requiredFields
      .filter((field) => !details[field.key])
      .map((field) => ({ label: field.label, section: "House details", targetId: field.targetId })),
    ...documents
      .filter((doc) => doc.importance === "required" && doc.state.status !== "uploaded")
      .map((doc) => ({ label: doc.name, section: "Documents", targetId: `doc-${doc.id}` })),
  ];

  return (
    <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
      <div className="flex min-w-0 flex-col gap-5">
        <HouseDetailsCard
          details={details}
          onChange={updateDetails}
          ratePerM2={shownEstimate?.cost_per_m2_excl_vat_sar}
          contingencyPct={shownEstimate ? Math.round(shownEstimate.contingency_pct * 100) : 10}
        />
        <DocumentsCard documents={documents} onFiles={attachFiles} onRemove={removeFile} />
      </div>
      <aside aria-label="Readiness and estimate" className="flex flex-col gap-5">
        <ReadinessCard
          items={readiness}
          canBuild={Boolean(current?.estimate)}
          building={building}
          error={buildError}
          onBuild={buildProject}
        />
        <EstimateCard
          estimate={shownEstimate}
          error={current?.error}
          loading={loading}
          handover={handoverLabel(details)}
        />
      </aside>
    </div>
  );
}
