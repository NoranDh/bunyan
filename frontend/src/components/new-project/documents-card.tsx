"use client";

import { useRef, useState } from "react";
import { ArrowUpFromLine, Check, File, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { SurfaceCard } from "@/components/shell/surface-card";
import type { DocumentImportance, ProjectDocument } from "@/lib/new-project";
import { cn } from "@/lib/utils";
import { SectionHeading } from "./form-controls";

const importanceChip: Record<DocumentImportance, { label: string; className: string }> = {
  required: { label: "Required", className: "bg-teal-800 text-white dark:bg-[#87a3a6] dark:text-[#080a0b]" },
  important: { label: "Important", className: "bg-[rgba(29,51,54,0.12)] text-teal-800 dark:bg-white/10 dark:text-[#f5f5f2]" },
  helpful: { label: "Helpful", className: "bg-[rgba(8,10,11,0.06)] text-ink-muted dark:bg-white/6" },
};

type DocumentsCardProps = {
  documents: ProjectDocument[];
  onFiles: (files: File[], documentId?: string) => void;
  onRemove: (documentId: string) => void;
};

export function DocumentsCard({ documents, onFiles, onRemove }: DocumentsCardProps) {
  const uploaded = documents.filter((doc) => doc.state.status === "uploaded").length;

  return (
    <SurfaceCard
      surface="glass-card"
      role="region"
      aria-labelledby="h-docs"
      className="gap-3.5 p-6"
    >
      <SectionHeading
        id="h-docs"
        title="Documents"
        description="Required ones are needed before Bunyan can build the plan."
        done={uploaded}
        total={documents.length}
      />
      <DropZone onFiles={(files) => onFiles(files)} />
      <div className="flex flex-col">
        {documents.map((doc) => (
          <DocumentRow
            key={doc.id}
            doc={doc}
            onFiles={(files) => onFiles(files, doc.id)}
            onRemove={() => onRemove(doc.id)}
          />
        ))}
      </div>
    </SurfaceCard>
  );
}

function DropZone({ onFiles }: { onFiles: (files: File[]) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  return (
    <div
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        onFiles(Array.from(event.dataTransfer.files));
      }}
      className={cn(
        "flex items-center gap-4 rounded-[18px] border-[1.5px] border-dashed border-[#8a9ea0] bg-[rgba(220,231,232,0.35)] px-5 dark:border-[#3a4245] dark:bg-white/4 py-[18px] transition-colors",
        dragging && "border-teal-500 bg-[rgba(220,231,232,0.6)] dark:border-[#87a3a6] dark:bg-white/8"
      )}
    >
      <span className="grid size-11 flex-none place-items-center rounded-full bg-[linear-gradient(160deg,#698f93,#284346)] text-white">
        <ArrowUpFromLine aria-hidden className="size-[19px]" strokeWidth={2} />
      </span>
      <div className="grow">
        <b className="block text-[14px] font-semibold text-ink">Drop files here</b>
        <span className="text-[12px] text-ink-muted">
          PDF, DWG, XLSX or photos. Bunyan matches each file to a document below.
        </span>
      </div>
      <Button
        onClick={() => inputRef.current?.click()}
        className="h-auto min-h-11 rounded-full border-0 bg-teal-800 px-5 text-[13px] leading-[normal] font-semibold normal-nums text-white hover:bg-teal-900 dark:bg-[#87a3a6] dark:text-[#080a0b] dark:hover:bg-[#9bb4b7]"
      >
        Browse files
      </Button>
      <input
        ref={inputRef}
        type="file"
        multiple
        hidden
        accept=".pdf,.dwg,.xlsx,image/*"
        onChange={(event) => {
          onFiles(Array.from(event.target.files ?? []));
          event.target.value = "";
        }}
      />
    </div>
  );
}

function DocumentRow({
  doc,
  onFiles,
  onRemove,
}: {
  doc: ProjectDocument;
  onFiles: (files: File[]) => void;
  onRemove: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const { state } = doc;
  const chip = importanceChip[doc.importance];

  return (
    <div id={`doc-${doc.id}`} className="flex items-center gap-3.5 border-t border-divider py-3">
      {state.status === "uploaded" ? (
        <span className="grid size-10 flex-none place-items-center rounded-[12px] bg-success-bg text-success animate-in fade-in zoom-in-50 duration-300">
          <Check aria-hidden className="size-[18px] animate-in zoom-in-0 spin-in-[-45deg] delay-100 duration-300 fill-mode-both" strokeWidth={2.2} />
        </span>
      ) : state.status === "processing" ? (
        <span className="grid size-10 flex-none place-items-center rounded-[12px] bg-success-bg text-success">
          <ArrowUpFromLine aria-hidden className="size-[17px] animate-pulse" strokeWidth={2} />
        </span>
      ) : (
        <span className="grid size-10 flex-none place-items-center rounded-[12px] border-[1.5px] border-dashed border-teal-100 text-teal-300 dark:border-[#3a4245] dark:text-[#8a9093]">
          <File aria-hidden className="size-[17px]" strokeWidth={1.8} />
        </span>
      )}

      {state.status === "processing" ? (
        <div className="flex min-w-0 grow flex-col gap-1.5">
          <span className="flex justify-between text-[14px] font-semibold text-ink">
            {doc.name}
            <span className="truncate pl-3 text-[12px] font-normal text-ink-muted">
              Uploading {state.fileName} · {state.progress}%
            </span>
          </span>
          <Progress
            value={state.progress}
            aria-label={`Uploading ${doc.name}`}
            className="**:data-[slot=progress-indicator]:rounded-full **:data-[slot=progress-indicator]:bg-success **:data-[slot=progress-indicator]:transition-none **:data-[slot=progress-track]:h-[6px] **:data-[slot=progress-track]:bg-track"
          />
        </div>
      ) : (
        <div className="flex min-w-0 grow flex-col gap-[3px]">
          {state.status === "uploaded" ? (
            <>
              <span className="text-[14px] font-semibold text-ink">{doc.name}</span>
              <span className="flex items-center gap-2 text-[12px] text-ink-muted">
                {state.aiNote ? (
                  <Badge className="h-auto rounded-full border-0 bg-ai-bg px-2 py-px text-[12px] leading-[1.45] font-semibold text-ai">
                    ✦ {state.aiNote}
                  </Badge>
                ) : null}
                {state.url ? (
                  <a
                    href={state.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`View ${state.fileName} in a new tab`}
                    className="font-semibold text-[#375a5e] underline hover:text-teal-900 dark:text-[#a7babb] dark:hover:text-[#f5f5f2]"
                  >
                    View
                  </a>
                ) : null}
              </span>
            </>
          ) : (
            <>
              <span className="flex items-center gap-2 text-[14px] font-semibold text-ink">
                {doc.name}
                <Badge
                  className={cn(
                    "h-auto rounded-full border-0 px-[9px] py-0.5 text-[11px] leading-[1.45] font-semibold",
                    chip.className
                  )}
                >
                  {chip.label}
                </Badge>
              </span>
              <span className="text-[12px] text-ink-muted">{doc.reason}</span>
            </>
          )}
        </div>
      )}

      {state.status === "uploaded" ? (
        <>
          <span className="flex items-center gap-1.5 text-[12px] whitespace-nowrap text-ink-muted">
            <File aria-hidden className="size-[15px] flex-none" strokeWidth={1.8} />
            {state.fileName} · {state.size}
          </span>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Remove ${state.fileName}`}
            onClick={onRemove}
            className="-my-1.5 -mr-2.5 -ml-1 size-11 flex-none rounded-full border-0 text-ink-muted hover:bg-black/5 hover:text-ink dark:hover:bg-white/8"
          >
            <X aria-hidden className="size-4" strokeWidth={2} />
          </Button>
        </>
      ) : null}

      {state.status === "processing" ? (
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Cancel uploading ${state.fileName}`}
          onClick={onRemove}
          className="-my-1.5 -mr-2.5 -ml-1 size-11 flex-none rounded-full border-0 text-ink-muted hover:bg-black/5 hover:text-ink dark:hover:bg-white/8"
        >
          <X aria-hidden className="size-4" strokeWidth={2} />
        </Button>
      ) : null}

      {state.status === "missing" ? (
        <>
          <Button
            variant="outline"
            aria-label={`Upload ${doc.name.toLowerCase()}`}
            onClick={() => inputRef.current?.click()}
            className="h-auto min-h-11 gap-1.5 rounded-full border-[1.5px] border-outline bg-white px-4 text-[13px] leading-[normal] font-semibold whitespace-nowrap text-teal-800 normal-nums hover:bg-white/80 hover:text-teal-800 dark:bg-[#20262a] dark:text-[#f5f5f2] dark:hover:bg-[#2a3134] dark:hover:text-[#f5f5f2]"
          >
            <ArrowUpFromLine aria-hidden className="size-[15px]" strokeWidth={2} />
            Upload
          </Button>
          <input
            ref={inputRef}
            type="file"
            hidden
            accept=".pdf,.dwg,.xlsx,image/*"
            onChange={(event) => {
              onFiles(Array.from(event.target.files ?? []));
              event.target.value = "";
            }}
          />
        </>
      ) : null}
    </div>
  );
}
