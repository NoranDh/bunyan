"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { postJson, type Estimate, type ProjectRecord } from "@/lib/api";
import {
  formatFileSize,
  handoverLabel,
  toProjectInput,
  initialDetails,
  initialDocuments,
  requiredFields,
  type DocumentState,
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

  // Uploads. The project doesn't exist on the server until "Build", so picked files stay in
  // the browser: the bar follows the file being read, and "View" opens a browser link to it.
  const nextUpload = useRef(0);
  const activeUploads = useRef(new Set<number>());
  const fileUrls = useRef(new Set<string>());

  useEffect(() => {
    const urls = fileUrls.current;
    const uploads = activeUploads.current;
    return () => {
      uploads.clear();
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const setDocState = (documentId: string, update: (state: DocumentState) => DocumentState) =>
    setDocuments((current) =>
      current.map((doc) => (doc.id === documentId ? { ...doc, state: update(doc.state) } : doc))
    );

  const forgetFile = (state: DocumentState) => {
    if (state.status === "processing") activeUploads.current.delete(state.upload);
    if (state.status === "uploaded" && state.url) {
      URL.revokeObjectURL(state.url);
      fileUrls.current.delete(state.url);
    }
  };

  const readFile = (documentId: string, file: File, upload: number) => {
    const started = performance.now();
    // Big files take a little longer so the bar reads as progress rather than a flash.
    const minMs = Math.min(2400, 900 + (file.size / (8 * 1024 * 1024)) * 1000);
    let read = 0;
    let shown = -1;
    const reader = new FileReader();
    reader.onprogress = (event) => {
      if (event.lengthComputable && event.total) read = event.loaded / event.total;
    };
    reader.onload = () => {
      read = 1;
    };
    reader.onerror = () => {
      read = -1;
    };
    reader.readAsArrayBuffer(file);

    const isCurrent = (state: DocumentState) => state.status === "processing" && state.upload === upload;

    const tick = () => {
      if (!activeUploads.current.has(upload)) {
        if (reader.readyState === FileReader.LOADING) reader.abort();
        return;
      }
      if (read < 0) {
        activeUploads.current.delete(upload);
        setDocState(documentId, (state) => (isCurrent(state) ? { status: "missing" } : state));
        return;
      }
      const fraction = Math.min(read, (performance.now() - started) / minMs);
      const percent = Math.round(fraction * 100);
      if (percent !== shown) {
        shown = percent;
        setDocState(documentId, (state) => (isCurrent(state) ? { ...state, progress: percent } : state));
      }
      if (fraction < 1) {
        setTimeout(tick, 40);
        return;
      }
      // Hold the full bar for a beat, then show the green check.
      setTimeout(() => {
        if (!activeUploads.current.delete(upload)) return;
        const url = URL.createObjectURL(file);
        fileUrls.current.add(url);
        setDocState(documentId, (state) =>
          isCurrent(state)
            ? { status: "uploaded", fileName: file.name, size: formatFileSize(file.size), url }
            : state
        );
      }, 350);
    };
    setTimeout(tick, 40);
  };

  const attachFiles = (files: File[], documentId?: string) => {
    if (files.length === 0) return;
    const targets = documentId
      ? [documentId]
      : documents.filter((doc) => doc.state.status === "missing").map((doc) => doc.id);
    const picks = targets.slice(0, files.length).map((id, i) => ({
      id,
      file: files[i],
      upload: ++nextUpload.current,
    }));
    if (picks.length === 0) return;
    for (const pick of picks) {
      const doc = documents.find((d) => d.id === pick.id);
      if (doc) forgetFile(doc.state);
      activeUploads.current.add(pick.upload);
    }
    setDocuments((current) =>
      current.map((doc) => {
        const pick = picks.find((p) => p.id === doc.id);
        return pick
          ? { ...doc, state: { status: "processing", fileName: pick.file.name, progress: 0, upload: pick.upload } }
          : doc;
      })
    );
    for (const pick of picks) readFile(pick.id, pick.file, pick.upload);
  };

  const removeFile = (documentId: string) => {
    const doc = documents.find((d) => d.id === documentId);
    if (doc) forgetFile(doc.state);
    setDocState(documentId, () => ({ status: "missing" }));
  };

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
