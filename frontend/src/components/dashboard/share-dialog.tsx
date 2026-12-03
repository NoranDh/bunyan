"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { Download, Link as LinkIcon, X } from "lucide-react";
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

/** The client progress PDF (src/app/client-timeline/route.ts). */
export const CLIENT_TIMELINE_PDF = "/client-timeline";

export function ShareDialogRoot({
  progress,
  handover,
  children,
}: {
  progress: number;
  handover: string;
  children: React.ReactNode;
}) {
  return (
    <Dialog>
      {children}
      <ShareDialogContent progress={progress} handover={handover} />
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

function ShareDialogContent({ progress, handover }: { progress: number; handover: string }) {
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
          A one-page PDF progress update to send the homeowner: overall progress, each phase,
          milestones and the handover date. No costs, suppliers or internal notes.
        </DialogDescription>

        <div className="flex items-center gap-3.5 rounded-[16px] border-[1.5px] border-[#d6dfdf] p-3">
          <div
            aria-hidden
            className="box-border flex h-[150px] w-24 flex-none flex-col gap-1.5 overflow-hidden rounded-[12px] border-[1.5px] border-[#d3d5d5] bg-white"
          >
            <div className="h-[26px] bg-teal-800" />
            <div className="flex flex-col gap-1.5 px-2">
              <div className="h-1.5 w-[58px] rounded-[3px] bg-[#8A8F92]" />
              <div className="h-1 w-full rounded-[2px] bg-[#E6EEEE]">
                <div className="h-1 rounded-[2px] bg-teal-500" style={{ width: `${progress}%` }} />
              </div>
              <div className="flex gap-1">
                <div className="h-[18px] flex-1 rounded-[3px] bg-[#f0f5f5]" />
                <div className="h-[18px] flex-1 rounded-[3px] bg-[#f0f5f5]" />
              </div>
              {[100, 100, 70, 10].map((w, i) => (
                <div key={i} className="h-1 w-full rounded-[2px] bg-[#E6EEEE]">
                  <div className="h-1 rounded-[2px] bg-[#3E7A57]" style={{ width: `${w}%` }} />
                </div>
              ))}
              <div className="h-1.5 w-[46px] rounded-[3px] bg-[#BDBDB9]" />
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-semibold">Preview</span>
            <span className="text-[12px] text-[#3A3F42]">“Your home is {progress}% built.”</span>
            <span className="text-[12px] text-[#3A3F42]">Expected handover: {handover}</span>
          </div>
        </div>

        <a
          href={CLIENT_TIMELINE_PDF}
          download
          className="inline-flex items-center justify-center gap-2 self-end rounded-full bg-teal-800 px-[18px] py-[11px] text-[13px] leading-[1.45] font-semibold text-white no-underline hover:bg-teal-900"
        >
          <Download aria-hidden className="size-4" strokeWidth={2} />
          Download PDF
        </a>
      </DialogPrimitive.Popup>
    </DialogPortal>
  );
}
