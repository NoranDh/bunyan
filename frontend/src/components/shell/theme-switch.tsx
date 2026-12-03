"use client";

import { Switch as SwitchPrimitive } from "@base-ui/react/switch";
import { useTheme } from "@/lib/theme";
import { MoonIcon, SunIcon } from "./shell-icons";

export function ThemeSwitch() {
  const [dark, setDark] = useTheme();
  const Icon = dark ? MoonIcon : SunIcon;

  return (
    <SwitchPrimitive.Root
      checked={dark}
      onCheckedChange={setDark}
      aria-label="Dark mode"
      className="relative h-9 w-[62px] shrink-0 cursor-pointer rounded-full border-[1.5px] border-white/70 bg-white/92 p-0 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 dark:border-white/18 dark:bg-[#20262a]"
    >
      <SwitchPrimitive.Thumb className="absolute top-[3px] left-[3px] flex size-[27px] items-center justify-center rounded-full bg-teal-500 text-white transition-transform data-checked:translate-x-[26px] dark:bg-[#87a3a6] dark:text-[#080a0b]">
        <Icon className="size-[15px]" />
      </SwitchPrimitive.Thumb>
    </SwitchPrimitive.Root>
  );
}
