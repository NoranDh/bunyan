"use client";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { SurfaceCard } from "@/components/shell/surface-card";
import {
  cities,
  digitsOnly,
  filledDetailCount,
  finishLevels,
  floorOptions,
  formatStartDate,
  getFinishLevel,
  withThousands,
  DEFAULT_CONTINGENCY_PERCENT,
  type FinishLevel,
  type HouseDetails,
} from "@/lib/new-project";
import { cn } from "@/lib/utils";
import {
  Field,
  SectionHeading,
  SegmentedControl,
  SwitchCard,
  UnitField,
  fieldNeeded,
  fieldSurface,
  segmentGroup,
  segmentItem,
} from "./form-controls";

type HouseDetailsCardProps = {
  details: HouseDetails;
  onChange: (patch: Partial<HouseDetails>) => void;
};

export function HouseDetailsCard({ details, onChange }: HouseDetailsCardProps) {
  const { filled, total } = filledDetailCount(details);
  const usingCustom = details.customContingency !== "";

  return (
    <SurfaceCard
      surface="glass-card"
      role="region"
      aria-labelledby="h-details"
      className="gap-[18px] p-6"
    >
      <SectionHeading
        id="h-details"
        title="House details"
        description="Sets the quantities, rates, budget check and schedule."
        done={filled}
        total={total}
      />

      <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-3">
        <Field label="Built-up area" htmlFor="f-bua">
          <UnitField
            id="f-bua"
            unit="m²"
            value={details.builtUpArea}
            onChange={(value) => onChange({ builtUpArea: digitsOnly(value) })}
          />
        </Field>

        <Field label="Plot area" htmlFor="f-plot" required>
          <UnitField
            id="f-plot"
            unit="m²"
            placeholder="Enter plot area"
            needed={!details.plotArea}
            value={details.plotArea}
            onChange={(value) => onChange({ plotArea: digitsOnly(value) })}
          />
        </Field>

        <Field label="Floors" labelId="l-floors">
          <SegmentedControl
            labelId="l-floors"
            value={details.floors}
            onChange={(floors) => onChange({ floors })}
            options={floorOptions}
          />
        </Field>

        <Field label="City" htmlFor="f-city" required>
          <Select
            value={details.city || null}
            onValueChange={(city) => onChange({ city: city ?? "" })}
          >
            <SelectTrigger
              id="f-city"
              aria-required
              className={cn(
                "h-11 w-full gap-2 px-3.5 py-0 font-display text-[15px] leading-[normal] text-ink normal-nums data-placeholder:text-ink-muted data-[size=default]:h-11 [&_svg]:text-ink-muted",
                fieldSurface,
                !details.city && fieldNeeded
              )}
            >
              <SelectValue placeholder="Select city" />
            </SelectTrigger>
            <SelectContent>
              {cities.map((city) => (
                <SelectItem key={city} value={city}>
                  {city}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <Field label="Rough budget" htmlFor="f-budget">
          <UnitField
            id="f-budget"
            unit="SAR"
            value={withThousands(details.budget)}
            onChange={(value) => onChange({ budget: digitsOnly(value) })}
          />
        </Field>

        <Field label="Expected start date" htmlFor="f-start">
          <Popover>
            <PopoverTrigger
              render={
                <Button
                  id="f-start"
                  variant="outline"
                  className={cn(
                    "h-11 w-full justify-start bg-clip-border pr-3.5 pl-4 font-display text-[15px] leading-[normal] font-normal text-ink normal-nums hover:bg-white hover:text-ink aria-expanded:bg-white aria-expanded:text-ink dark:hover:bg-[#20262a] dark:aria-expanded:bg-[#20262a]",
                    fieldSurface
                  )}
                />
              }
            >
              {details.startDate ? (
                formatStartDate(details.startDate)
              ) : (
                <span className="text-muted-foreground">Pick a date</span>
              )}
            </PopoverTrigger>
            <PopoverContent align="start" className="w-auto p-0">
              <Calendar
                mode="single"
                selected={details.startDate}
                defaultMonth={details.startDate}
                onSelect={(startDate) => onChange({ startDate })}
              />
            </PopoverContent>
          </Popover>
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Field
          label="Finish level"
          labelId="l-finish"
          caption={`${getFinishLevel(details.finishLevel).ratePerM2} SAR per m² at this level`}
        >
          <SegmentedControl
            labelId="l-finish"
            value={details.finishLevel}
            onChange={(finishLevel) => onChange({ finishLevel: finishLevel as FinishLevel })}
            options={finishLevels}
          />
        </Field>

        <Field label="Contingency" labelId="l-contingency" caption="Kept aside for surprises on site">
          <ToggleGroup
            aria-labelledby="l-contingency"
            spacing={0.5}
            value={usingCustom ? [] : ["default"]}
            onValueChange={(next) => {
              if (next[0] === "default") onChange({ customContingency: "" });
            }}
            className={segmentGroup}
          >
            <ToggleGroupItem value="default" className={segmentItem}>
              {DEFAULT_CONTINGENCY_PERCENT}%
            </ToggleGroupItem>
            <Label
              className={cn(
                "flex min-h-[38px] items-center gap-1 rounded-full pr-3 pl-3.5 text-[13px] leading-[normal] font-medium text-teal-800 normal-nums dark:text-[#f5f5f2]",
                usingCustom && "bg-teal-800 font-semibold text-white dark:bg-[#87a3a6] dark:text-[#080a0b]"
              )}
            >
              Custom
              <Input
                aria-label="Custom contingency percent"
                placeholder="–"
                inputMode="decimal"
                value={details.customContingency}
                onChange={(event) =>
                  onChange({ customContingency: event.target.value.replace(/[^\d.]/g, "") })
                }
                className={cn(
                  "h-auto w-[34px] rounded-none border-0 border-b border-teal-100 bg-transparent px-0 py-0.5 text-center font-display text-[13px] font-medium text-ink focus-visible:border-teal-500 focus-visible:ring-0 md:text-[13px]",
                  usingCustom && "text-white placeholder:text-white/70"
                )}
              />
              %
            </Label>
          </ToggleGroup>
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <SwitchCard
          label="Roof annex"
          checked={details.roofAnnex}
          onCheckedChange={(roofAnnex) => onChange({ roofAnnex })}
        />
        <SwitchCard
          label="Basement"
          checked={details.basement}
          onCheckedChange={(basement) => onChange({ basement })}
        />
        <SwitchCard
          label="Pool"
          checked={details.pool}
          onCheckedChange={(pool) => onChange({ pool })}
        />
        <Label
          htmlFor="f-other"
          className={cn(
            "h-12 gap-2.5 pr-3.5 pl-4 text-[14px] leading-[1.45] font-normal text-ink",
            fieldSurface
          )}
        >
          <span className="flex-none">Other</span>
          <Input
            id="f-other"
            placeholder="Describe"
            value={details.other}
            onChange={(event) => onChange({ other: event.target.value })}
            className="h-auto min-w-0 rounded-none border-0 border-b border-[#d6dfdf] bg-transparent dark:border-[#2e3538] dark:bg-transparent px-0 py-0.5 text-[14px] leading-[normal] text-ink normal-nums focus-visible:border-teal-500 focus-visible:ring-0 md:text-[14px]"
          />
        </Label>
      </div>
    </SurfaceCard>
  );
}
