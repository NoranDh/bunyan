"use client";

import { useState } from "react";
import {
  earlyEstimate,
  formatFileSize,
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

export function NewProjectForm() {
  const [details, setDetails] = useState<HouseDetails>(initialDetails);
  const [documents, setDocuments] = useState<ProjectDocument[]>(initialDocuments);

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
        <HouseDetailsCard details={details} onChange={updateDetails} />
        <DocumentsCard documents={documents} onFiles={attachFiles} onRemove={removeFile} />
      </div>
      <aside aria-label="Readiness and estimate" className="flex flex-col gap-5">
        <ReadinessCard items={readiness} />
        <EstimateCard estimate={earlyEstimate(details)} />
      </aside>
    </div>
  );
}
