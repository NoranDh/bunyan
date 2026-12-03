"use client";

import { CardTitle } from "@/components/ui/card";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";

export const fieldSurface =
  "rounded-[14px] border-[1.5px] border-white/70 bg-white/92 dark:border-white/12 dark:bg-[rgba(32,38,42,0.92)]";
export const fieldNeeded =
  "border-dashed border-warning-border bg-[rgba(250,243,227,0.75)] dark:border-[#8f6210] dark:bg-[rgba(42,33,18,0.75)]";

export function SectionHeading({
  id,
  title,
  description,
  done,
  total,
}: {
  id: string;
  title: string;
  description: string;
  done: number;
  total: number;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <CardTitle
          id={id}
          role="heading"
          aria-level={2}
          className="font-display text-[22px] leading-[1.45] font-normal tracking-[-0.01em] text-ink"
        >
          {title}
        </CardTitle>
        <p className="mt-0.5 text-[12px] text-ink-muted">{description}</p>
      </div>
      <span className="font-display text-[15px] text-ink">
        {done}
        <span className="text-[12px] text-ink-muted"> / {total}</span>
      </span>
    </div>
  );
}

const labelText = "gap-0 text-[12px] leading-[1.45] font-normal text-ink-muted";

function RequiredMark() {
  return (
    <span aria-label="required" className="ml-[3px] text-[13px] font-semibold text-warning">
      *
    </span>
  );
}

export function Field({
  label,
  htmlFor,
  labelId,
  required,
  caption,
  children,
}: {
  label: string;
  htmlFor?: string;
  labelId?: string;
  required?: boolean;
  caption?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      {htmlFor ? (
        <Label htmlFor={htmlFor} className={labelText}>
          {label}
          {required ? <RequiredMark /> : null}
        </Label>
      ) : (
        <span id={labelId} className={cn("flex", labelText)}>
          {label}
          {required ? <RequiredMark /> : null}
        </span>
      )}
      {children}
      {caption ? <span className="text-[11px] text-ink-muted">{caption}</span> : null}
    </div>
  );
}

export function UnitField({
  id,
  value,
  onChange,
  unit,
  placeholder,
  needed,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  unit?: string;
  placeholder?: string;
  needed?: boolean;
}) {
  return (
    <InputGroup
      className={cn(
        "h-11 gap-2 px-3.5 has-[>[data-align=inline-end]]:[&>input]:pr-0",
        fieldSurface,
        needed && fieldNeeded
      )}
    >
      <InputGroupInput
        id={id}
        value={value}
        inputMode="numeric"
        placeholder={placeholder}
        aria-required={needed || undefined}
        onChange={(event) => onChange(event.target.value)}
        className="h-auto min-w-0 px-0.5 py-px font-display text-[15px] leading-[normal] text-ink normal-nums md:text-[15px]"
      />
      {unit ? (
        <InputGroupAddon align="inline-end" className="p-0 text-[12px] font-normal text-ink-muted">
          {unit}
        </InputGroupAddon>
      ) : null}
    </InputGroup>
  );
}

export const segmentItem =
  "h-[38px] min-w-0 rounded-full px-3.5 text-[13px] leading-[normal] font-medium text-teal-800 normal-nums hover:bg-teal-50 hover:text-teal-800 aria-pressed:bg-teal-800 aria-pressed:font-semibold aria-pressed:text-white aria-pressed:hover:bg-teal-800 aria-pressed:hover:text-white dark:text-[#f5f5f2] dark:hover:bg-[#2a3134] dark:hover:text-[#f5f5f2] dark:aria-pressed:bg-[#87a3a6] dark:aria-pressed:text-[#080a0b] dark:aria-pressed:hover:bg-[#87a3a6] dark:aria-pressed:hover:text-[#080a0b]";

export const segmentGroup =
  "rounded-full border-[1.5px] border-white/70 bg-white/92 p-[3px] dark:border-white/12 dark:bg-[rgba(32,38,42,0.92)]";

export function SegmentedControl({
  labelId,
  value,
  onChange,
  options,
}: {
  labelId: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string; ariaLabel?: string }[];
}) {
  return (
    <ToggleGroup
      aria-labelledby={labelId}
      spacing={0.5}
      value={[value]}
      onValueChange={(next) => {
        if (next[0]) onChange(next[0]);
      }}
      className={segmentGroup}
    >
      {options.map((option) => (
        <ToggleGroupItem
          key={option.value}
          value={option.value}
          aria-label={option.ariaLabel}
          className={segmentItem}
        >
          {option.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

export function SwitchCard({
  label,
  checked,
  onCheckedChange,
}: {
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <div
      className={cn(
        "box-content flex h-12 items-center justify-between gap-3 pr-2.5 pl-4",
        fieldSurface
      )}
    >
      <span className="text-[14px] text-ink">{label}</span>
      <Switch
        aria-label={label}
        checked={checked}
        onCheckedChange={onCheckedChange}
        className="border-0 px-[3px] data-checked:bg-teal-800 data-unchecked:bg-[rgba(8,10,11,0.16)] dark:data-checked:bg-[#87a3a6] dark:data-unchecked:bg-white/16 data-[size=default]:h-7 data-[size=default]:w-12 **:data-[slot=switch-thumb]:size-[22px]! **:data-[slot=switch-thumb]:bg-white! **:data-[slot=switch-thumb]:shadow-[0_1px_3px_rgba(8,10,11,0.2)]! **:data-[slot=switch-thumb]:data-checked:translate-x-5!"
      />
    </div>
  );
}
