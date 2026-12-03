"use client";

import { useEffect, useState } from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { Link as LinkIcon, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

export function ShareDialogRoot({
  url,
  progress,
  children,
}: {
  url: string;
  progress: number;
  children: React.ReactNode;
}) {
  return (
    <Dialog>
      {children}
      <ShareDialogContent url={url} progress={progress} />
    </Dialog>
  );
}

export function ShareRailButton() {
  return (
    <DialogTrigger
      render={
        <Button
          aria-label="Share client timeline"
          className="size-11 rounded-full border-[1.5px] border-dashed border-[#8A8F92] bg-white bg-clip-border text-teal-800 hover:bg-[#f2f6f6] dark:border-[#2e3538] dark:bg-[#20262a] dark:text-[#f5f5f2] dark:hover:bg-[#2a3134]"
        />
      }
    >
      <LinkIcon aria-hidden className="size-[18px]" strokeWidth={1.7} />
    </DialogTrigger>
  );
}

export function ShareHeaderButton() {
  return (
    <DialogTrigger
      render={
        <Button className="h-auto min-h-[46px] rounded-full border-0 bg-white px-5 py-3 text-[13px] font-semibold text-ink shadow-[0_6px_18px_rgba(23,42,44,0.18)] hover:bg-white/90 dark:bg-[#20262a] dark:text-[#f5f5f2] dark:hover:bg-[#2a3134]" />
      }
    >
      Share client timeline
    </DialogTrigger>
  );
}

function ShareDialogContent({ url, progress }: { url: string; progress: number }) {
  const [active, setActive] = useState(true);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(`https://${url}`);
      setCopyError(false);
      setCopied(true);
    } catch {
      setCopyError(true);
    }
  }

  return (
    <DialogPortal>
      <DialogOverlay className="bg-[rgba(35,39,42,0.35)] supports-backdrop-filter:backdrop-blur-none" />
      <DialogPrimitive.Popup
        data-slot="dialog-content"
        className="fixed top-[140px] left-1/2 z-50 flex w-[480px] max-w-[calc(100%-32px)] -translate-x-1/2 flex-col gap-4 rounded-[24px] border-[1.5px] border-[#d3d5d5] bg-white p-[26px] text-[13px] leading-[1.45] text-ink tabular-nums shadow-[0_20px_50px_rgba(0,0,0,0.16)] outline-none data-closed:animate-out data-closed:fade-out-0 data-open:animate-in data-open:fade-in-0"
      >
        <div className="flex items-center justify-between">
          <DialogTitle className="font-display text-[20px] leading-[1.45] font-normal text-ink">
            Share client timeline
          </DialogTitle>
          <DialogClose
            render={
              <Button
                variant="outline"
                aria-label="Close"
                className="size-10 rounded-full border-[1.5px] border-[#d3d5d5] bg-white p-0 text-ink hover:bg-[#f2f6f6] hover:text-ink"
              />
            }
          >
            <X aria-hidden className="size-4" strokeWidth={2} />
          </DialogClose>
        </div>

        <DialogDescription className="text-[13px] leading-[1.45] text-[#3A3F42]">
          A read-only page for the homeowner: milestones and handover date only. No costs,
          suppliers or internal notes.
        </DialogDescription>

        <Label className="flex items-center justify-between gap-3 rounded-[16px] border-[1.5px] border-[#d6dfdf] px-4 py-3 text-[13px] leading-[1.45] font-semibold text-ink">
          Link is active
          <Switch
            checked={active}
            onCheckedChange={setActive}
            className="border-0 px-[3px] data-checked:bg-teal-800 data-unchecked:bg-[#BDBDB9] data-[size=default]:h-[26px] data-[size=default]:w-11 **:data-[slot=switch-thumb]:size-5! **:data-[slot=switch-thumb]:bg-white! **:data-[slot=switch-thumb]:data-checked:translate-x-[18px]!"
          />
        </Label>

        <div className={cn("flex flex-col gap-1.5", !active && "opacity-50")}>
          <div className="flex gap-2">
            <Label htmlFor="share-link" className="sr-only">
              Client link
            </Label>
            <Input
              id="share-link"
              readOnly
              disabled={!active}
              value={url}
              className="h-auto min-w-0 flex-auto rounded-full border-[1.5px] border-[#d6dfdf] bg-[#f0f5f5] px-4 py-[11px] text-[13px] leading-[1.45] text-ink md:text-[13px] disabled:opacity-100"
            />
            <Button
              onClick={copy}
              disabled={!active}
              className="h-auto rounded-full border-0 bg-teal-800 px-[18px] py-[11px] text-[13px] leading-[1.45] font-semibold text-white hover:bg-teal-900 disabled:opacity-100"
            >
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>
          {copyError ? (
            <p className="px-2 text-[12px] text-danger">Couldn&apos;t copy the link. Try again.</p>
          ) : null}
        </div>

        {active ? (
          <div className="flex items-center gap-3.5">
            <div
              aria-hidden
              className="box-border flex h-[150px] w-24 flex-col gap-1.5 rounded-[16px] border-[1.5px] border-[#d3d5d5] bg-[#f0f5f5] p-2"
            >
              <div className="h-[34px] rounded-[8px] bg-[#D3D3D0]" />
              <div className="h-1.5 w-[62px] rounded-[3px] bg-[#8A8F92]" />
              <div className="h-1.5 w-[46px] rounded-[3px] bg-[#BDBDB9]" />
              <div className="ml-1.5 flex-auto border-l-2 border-[#BDBDB9]" />
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-semibold">Preview</span>
              <span className="text-[12px] text-[#3A3F42]">“Your home is {progress}% built.”</span>
              <a
                href="#"
                target="_blank"
                rel="noreferrer"
                className="text-[12px] text-[#375a5e] underline hover:text-[#172a2c]"
              >
                Open client view
              </a>
            </div>
          </div>
        ) : null}
      </DialogPrimitive.Popup>
    </DialogPortal>
  );
}
