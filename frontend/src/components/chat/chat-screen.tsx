"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowRight, FileText, Paperclip, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import {
  MAX_SPEC_PDF_BYTES,
  describeAssumption,
  describeExtracted,
  fieldLabel,
  formatNumber,
  postIntake,
  type IntakeResult,
  type MissingInfoSeverity,
} from "@/lib/intake";
import { formatFileSize } from "@/lib/new-project";
import { cn } from "@/lib/utils";

type Message =
  | { id: number; role: "user"; text: string; fileName?: string }
  | { id: number; role: "assistant"; status: "pending" }
  | { id: number; role: "assistant"; status: "done"; result: IntakeResult }
  | { id: number; role: "assistant"; status: "error"; error: string };

const severityChip: Record<MissingInfoSeverity, { label: string; className: string }> = {
  blocker: { label: "Required", className: "bg-teal-800 text-white dark:bg-[#87a3a6] dark:text-[#080a0b]" },
  high: { label: "Important", className: "bg-[rgba(29,51,54,0.12)] text-teal-800 dark:bg-white/10 dark:text-[#f5f5f2]" },
  medium: { label: "Helpful", className: "bg-[rgba(8,10,11,0.06)] text-ink-muted" },
};

export function ChatScreen({ firstName }: { firstName: string }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(0);

  const pending = messages.some((m) => m.role === "assistant" && m.status === "pending");
  const started = messages.length > 0;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  async function send() {
    const text = draft.trim();
    if ((!text && !file) || pending) return;

    const history = messages
      .filter((m): m is Extract<Message, { role: "user" }> => m.role === "user")
      .map((m) => m.text)
      .filter(Boolean);
    const conversation = [...history, text].filter(Boolean).join("\n");
    const attached = file;

    const userId = nextId.current++;
    const replyId = nextId.current++;
    setMessages((current) => [
      ...current,
      { id: userId, role: "user", text, fileName: attached?.name },
      { id: replyId, role: "assistant", status: "pending" },
    ]);
    setDraft("");
    setFile(null);
    setFileError(null);

    try {
      const result = await postIntake(conversation, attached);
      setMessages((current) =>
        current.map((m) => (m.id === replyId ? { id: replyId, role: "assistant", status: "done", result } : m))
      );
    } catch (error) {
      const message =
        error instanceof TypeError
          ? "I couldn't reach Bunyan's assistant. Check that the backend is running, then try again."
          : error instanceof Error
            ? error.message
            : "Something went wrong. Try again.";
      setMessages((current) =>
        current.map((m) =>
          m.id === replyId ? { id: replyId, role: "assistant", status: "error", error: message } : m
        )
      );
    }
  }

  function pickFile(selected: File | undefined) {
    if (!selected) return;
    if (selected.type !== "application/pdf") {
      setFileError("Attach a PDF spec. Other file types aren't read yet.");
      return;
    }
    if (selected.size > MAX_SPEC_PDF_BYTES) {
      setFileError("That PDF is over 10 MB. Try a smaller file.");
      return;
    }
    setFileError(null);
    setFile(selected);
  }

  return (
    <div className="mt-1.5 grid min-h-0 grow grid-cols-1 gap-[18px]">
      <section
        aria-label="Chat with the assistant"
        className={cn(
          "flex min-h-0 flex-col items-center justify-start gap-7 pt-[230px]",
          started && "pb-6"
        )}
      >
        <div className="flex w-full max-w-[760px] flex-col items-center gap-[22px]">
          <div className="flex items-center gap-3">
            <AssistantAvatar />
            <p className="font-display text-[24px] leading-[1.3] font-medium text-[#172A2C] dark:text-[#f5f5f2]">
              Hi {firstName}. What would you like to know about your project?
            </p>
          </div>
        </div>

        {started ? (
          <div
            role="log"
            aria-live="polite"
            aria-label="Conversation"
            className="flex w-full max-w-[760px] flex-col gap-5"
          >
            {messages.map((message) =>
              message.role === "user" ? (
                <UserMessage key={message.id} text={message.text} fileName={message.fileName} />
              ) : (
                <AssistantMessage key={message.id} message={message} />
              )
            )}
            <div ref={endRef} />
          </div>
        ) : null}

        <div className="flex w-full max-w-[760px] flex-col gap-2">
          {file || fileError ? (
            <div className="flex items-center gap-2 px-2 text-[13px]">
              {file ? (
                <Badge className="h-auto gap-1.5 rounded-full border-0 bg-white/80 py-1 pr-1 pl-3 text-[13px] font-medium text-ink dark:bg-[#20262a]">
                  <FileText aria-hidden className="size-3.5" strokeWidth={1.8} />
                  {file.name} · {formatFileSize(file.size)}
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove ${file.name}`}
                    onClick={() => setFile(null)}
                    className="size-6 rounded-full border-0 text-ink-muted hover:bg-black/5 dark:hover:bg-white/8"
                  >
                    <X aria-hidden className="size-3.5" />
                  </Button>
                </Badge>
              ) : null}
              {fileError ? <span className="text-danger">{fileError}</span> : null}
            </div>
          ) : null}

          <form
            onSubmit={(event) => {
              event.preventDefault();
              void send();
            }}
          >
            <InputGroup className="h-[58px] gap-2.5 rounded-full border border-white/90 bg-white/80 py-1.5 pr-1.5 pl-2 shadow-[0_4px_16px_rgba(23,42,44,0.06)] has-disabled:bg-white/80 dark:border-white/12 dark:bg-[rgba(32,38,42,0.92)] dark:shadow-[0_4px_16px_rgba(0,0,0,0.3)] dark:has-disabled:bg-[rgba(32,38,42,0.92)] has-disabled:opacity-100 has-[>[data-align=inline-end]]:[&>input]:pr-0.5 has-[>[data-align=inline-start]]:[&>input]:pl-0.5">
              <InputGroupAddon className="p-0 has-[>button]:ml-0">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Attach a file"
                  onClick={() => fileInputRef.current?.click()}
                  className="size-10 rounded-full border-0 text-muted-foreground hover:bg-black/5 hover:text-ink dark:hover:bg-white/8"
                >
                  <Paperclip aria-hidden className="size-[19px]" strokeWidth={1.8} />
                </Button>
              </InputGroupAddon>
              <InputGroupInput
                aria-label="Message the assistant"
                placeholder="Reply, or drop in drawings and photos…"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                className="h-auto px-0.5 py-px text-[15px] leading-[normal] text-[#080A0B] placeholder:text-[#757575] md:text-[15px] dark:bg-transparent dark:text-[#f5f5f2] dark:placeholder:text-[#8a9093]"
              />
              <InputGroupAddon align="inline-end" className="p-0 has-[>button]:mr-0">
                <Button
                  type="submit"
                  size="icon"
                  aria-label="Send"
                  disabled={pending || (!draft.trim() && !file)}
                  className="size-11 rounded-full border-0 bg-teal-700 text-white hover:bg-teal-800 disabled:opacity-100 dark:bg-[#87a3a6] dark:text-[#080a0b] dark:hover:bg-[#9bb4b7]"
                >
                  <ArrowRight aria-hidden className="size-[18px]" strokeWidth={2} />
                </Button>
              </InputGroupAddon>
            </InputGroup>
          </form>
          <input
            ref={fileInputRef}
            type="file"
            hidden
            accept="application/pdf"
            onChange={(event) => {
              pickFile(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
        </div>
      </section>
    </div>
  );
}

function AssistantAvatar() {
  return (
    <span
      aria-hidden
      className="grid size-[34px] flex-none place-items-center rounded-full bg-[linear-gradient(145deg,#577F84,#375A5E)]"
    >
      <Image
        src="/brand/bunyan-mark.png"
        alt=""
        width={200}
        height={239}
        className="h-[18px] w-[15px] object-contain"
      />
    </span>
  );
}

function UserMessage({ text, fileName }: { text: string; fileName?: string }) {
  return (
    <div className="flex flex-col items-end gap-1.5">
      {text ? (
        <p className="max-w-[80%] rounded-[20px] rounded-br-md bg-teal-800 px-4 dark:bg-[#2b4a4e] py-2.5 text-[15px] whitespace-pre-wrap text-white">
          {text}
        </p>
      ) : null}
      {fileName ? (
        <span className="flex items-center gap-1.5 text-[13px] text-ink-muted">
          <FileText aria-hidden className="size-3.5" strokeWidth={1.8} />
          {fileName}
        </span>
      ) : null}
    </div>
  );
}

function AssistantMessage({ message }: { message: Exclude<Message, { role: "user" }> }) {
  return (
    <div className="flex items-start gap-3">
      <AssistantAvatar />
      <div className="min-w-0 grow pt-1">
        {message.status === "pending" ? (
          <p className="text-[15px] text-ink-muted" aria-label="The assistant is reading">
            Reading what you shared…
          </p>
        ) : message.status === "error" ? (
          <p className="text-[15px] text-danger">{message.error}</p>
        ) : (
          <IntakeReply result={message.result} />
        )}
      </div>
    </div>
  );
}

function IntakeReply({ result }: { result: IntakeResult }) {
  const extracted = describeExtracted(result.extracted);
  const estimate = result.estimate;

  return (
    <div className="flex flex-col gap-3.5 rounded-[18px] border border-white/65 bg-white/60 p-4 text-[14px] text-ink shadow-[0_4px_16px_rgba(23,42,44,0.06)] dark:border-white/9 dark:bg-transparent dark:bg-[linear-gradient(155deg,rgba(40,48,52,0.72),rgba(23,27,29,0.52))] dark:shadow-[0_18px_40px_rgba(0,0,0,0.38)]">
      {extracted.length ? (
        <div className="flex flex-col gap-2">
          <p className="font-semibold">Here’s what I picked up</p>
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1">
            {extracted.map((field) => (
              <div key={field.key} className="contents">
                <dt className="text-ink-muted">{field.label}</dt>
                <dd className="font-display">{field.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : (
        <p>I couldn’t pick out any house details yet. Tell me the area, floors, city and budget.</p>
      )}

      {result.missing_fields.length ? (
        <p>
          <span className="font-semibold">Still needed: </span>
          {result.missing_fields.map(fieldLabel).join(", ")}
        </p>
      ) : null}

      {result.assumed_defaults.length ? (
        <p className="text-ink-muted">Assumed for now: {result.assumed_defaults.map(describeAssumption).join(", ")}</p>
      ) : null}

      {result.missing_info.length ? (
        <div className="flex flex-col gap-2">
          <p className="font-semibold">Documents that would help</p>
          <ul className="flex flex-col">
            {result.missing_info.map((info) => {
              const chip = severityChip[info.severity];
              return (
                <li key={info.item} className="flex flex-col gap-0.5 border-t border-divider py-2">
                  <span className="flex items-center gap-2 font-semibold">
                    {fieldLabel(info.item)}
                    <Badge
                      className={cn(
                        "h-auto rounded-full border-0 px-[9px] py-0.5 text-[11px] leading-[1.45] font-semibold",
                        chip.className
                      )}
                    >
                      {chip.label}
                    </Badge>
                  </span>
                  <span className="text-[13px] text-ink-muted">{info.why_it_matters}</span>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      {estimate ? (
        <div className="flex flex-col gap-1 border-t border-divider pt-3">
          <p className="font-semibold">Early estimate</p>
          <p>
            <span className="font-display text-[22px]">
              {formatNumber(estimate.total_incl_vat_sar)}
            </span>{" "}
            <span className="text-[12px] text-ink-muted">SAR incl. VAT</span>
          </p>
          <p className="text-[13px] text-ink-muted">
            {formatNumber(estimate.subtotal_excl_vat_sar)} excl. VAT + VAT{" "}
            {Math.round(estimate.vat_pct * 100)}% {formatNumber(estimate.vat_sar)}
          </p>
          {estimate.budget_fit ? (
            <p
              className={cn(
                "text-[13px] font-semibold",
                estimate.budget_fit.status === "over" ? "text-danger" : "text-success"
              )}
            >
              {formatNumber(Math.abs(estimate.budget_fit.difference_sar))}{" "}
              {estimate.budget_fit.status === "over" ? "over" : "under"} the{" "}
              {formatNumber(estimate.budget_fit.budget_incl_vat_sar)} budget
            </p>
          ) : null}
          <p className="text-[12px] text-ink-muted italic">{estimate.disclaimer}</p>
        </div>
      ) : null}

      {result.note ? <p className="text-[13px] text-ink-muted">{result.note}</p> : null}
    </div>
  );
}
