import Link from "next/link";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { user } from "@/lib/data";
import { BrandMark } from "./brand-mark";
import { ThemeSwitch } from "./theme-switch";

export function OverviewTopBar() {
  return (
    <header className="flex items-center gap-4">
      <Link href="/" aria-label="Bunyan home" className="flex flex-none items-center">
        <BrandMark variant="overview" />
      </Link>
      <div className="grow" />
      <ThemeSwitch />
      <Link href="#" aria-label="Account" className="rounded-full">
        <Avatar className="size-[42px] after:hidden">
          <AvatarFallback className="bg-[linear-gradient(145deg,#A7BABB,#698F93)] font-display text-[15px] font-semibold text-teal-900">
            {user.initial}
          </AvatarFallback>
        </Avatar>
      </Link>
    </header>
  );
}
