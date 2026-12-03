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
  /** From the live estimate: cost per m² before VAT, and the contingency the engine applies. */
  ratePerM2?: number;
  contingencyPct?: number;
};

export function HouseDetailsCard({
  details,
  onChange,
  ratePerM2,
  contingencyPct = 10,
}: HouseDetailsCardProps) {
  const { filled, total } = filledDetailCount(details);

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
        description="Sets the quantities, rates, proposed budget and schedule."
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

        <Field label="Build time" htmlFor="f-months">
          <UnitField
            id="f-months"
            unit="months"
            value={details.buildMonths}
            onChange={(value) => onChange({ buildMonths: digitsOnly(value).slice(0, 2) })}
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
          caption={
            ratePerM2
              ? `${ratePerM2.toLocaleString("en-US")} SAR per m² before VAT at this level`
              : "Rates come from the estimate"
          }
        >
          <SegmentedControl
            labelId="l-finish"
            value={details.finishLevel}
            onChange={(finishLevel) => onChange({ finishLevel: finishLevel as FinishLevel })}
            options={finishLevels}
          />
        </Field>

        <Field label="Contingency" labelId="l-contingency" caption="Kept aside for surprises on site">
          <ToggleGroup aria-labelledby="l-contingency" spacing={0.5} value={["fixed"]} className={segmentGroup}>
            <ToggleGroupItem value="fixed" className={segmentItem}>
              {contingencyPct}%
            </ToggleGroupItem>
          </ToggleGroup>
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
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
