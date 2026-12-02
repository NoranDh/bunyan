"use client";

import { useState } from "react";
import { Switch as SwitchPrimitive } from "@base-ui/react/switch";
import { Moon, Sun } from "lucide-react";

export function ThemeSwitch() {
  const [dark, setDark] = useState(false);
  const Icon = dark ? Moon : Sun;

  return (
    <SwitchPrimitive.Root
      checked={dark}
      onCheckedChange={setDark}
      aria-label="Dark mode"
      className="relative h-9 w-[62px] shrink-0 cursor-pointer rounded-full border-[1.5px] border-white/70 bg-white/92 p-0 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <SwitchPrimitive.Thumb className="absolute top-[3px] left-[3px] flex size-[27px] items-center justify-center rounded-full bg-teal-500 text-white transition-transform data-checked:translate-x-[26px]">
        <Icon aria-hidden className="size-[15px]" strokeWidth={1.9} />
      </SwitchPrimitive.Thumb>
    </SwitchPrimitive.Root>
  );
}
