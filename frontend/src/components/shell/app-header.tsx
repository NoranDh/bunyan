import Link from "next/link";
import { connection } from "next/server";
import { ChevronDown } from "lucide-react";
import { BellIcon } from "./shell-icons";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { user } from "@/lib/data";
import { displayName, listProjects } from "@/lib/project";
import { cn } from "@/lib/utils";
import { ThemeSwitch } from "./theme-switch";

type AppHeaderProps = {
  projectName: string;
  searchPlaceholder?: string;
  variant?: "setup" | "chat" | "dashboard";
  actions?: React.ReactNode;
};

export async function AppHeader({
  projectName,
  searchPlaceholder = "Search projects…",
  variant = "setup",
  actions,
}: AppHeaderProps) {
  // Read the project list per request, not once at build time.
  await connection();
  const projects = await listProjects().catch(() => []);
  const chat = variant === "chat";
  const dashboard = variant === "dashboard";

  return (
    <div className="flex flex-wrap items-center gap-3">
      <InputGroup
        className={cn(
          "h-auto w-auto flex-[0_1_360px] gap-0 rounded-full border-[1.5px] border-white/70 bg-white/92 px-[18px] py-[11px] has-[>[data-align=inline-start]]:[&>input]:pl-3 dark:border-white/12 dark:bg-[rgba(32,38,42,0.92)]",
          variant === "setup" && "box-content",
          dashboard && "w-[360px] flex-[0_1_360px] has-[>[data-align=inline-start]]:[&>input]:pl-2.5"
        )}
      >
        <InputGroupAddon className="p-0">
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            className="size-[13.85px] text-muted-foreground dark:text-[#a3aaad]"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-4-4" />
          </svg>
        </InputGroupAddon>
        <InputGroupInput
          aria-label="Search"
          placeholder={searchPlaceholder}
          className={cn(
            "h-auto px-0.5 py-px text-[13px] text-ink placeholder:text-muted-foreground md:text-[13px] dark:bg-transparent dark:placeholder:text-[#8a9093]",
            dashboard && "px-0 py-0",
            chat ? "leading-[normal]" : "leading-[1.45]"
          )}
        />
      </InputGroup>

      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="outline"
              className={cn(
                "h-auto min-h-11 gap-2 rounded-full border-[1.5px] border-white/70 bg-white/92 bg-clip-border px-4 py-2.5 text-[13px] font-normal text-ink hover:bg-white hover:text-ink aria-expanded:bg-white aria-expanded:text-ink dark:border-white/12 dark:bg-[rgba(32,38,42,0.92)] dark:hover:bg-[#20262a] dark:aria-expanded:bg-[#20262a]",
                chat && "leading-[normal]"
              )}
            />
          }
        >
          {projectName}
          <ChevronDown aria-hidden className="size-3.5" strokeWidth={2} />
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Current</DropdownMenuLabel>
            <DropdownMenuItem>{projectName}</DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuLabel>Your projects</DropdownMenuLabel>
            {projects.map((project) => (
              <DropdownMenuItem
                key={project.id}
                render={<Link href={`/projects/${encodeURIComponent(project.id)}/open`} />}
              >
                {displayName(project.name)}
              </DropdownMenuItem>
            ))}
            <DropdownMenuItem render={<Link href="/projects/new" />}>New project…</DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <span className="flex-auto" />

      <Button
        variant="secondary"
        aria-label="Notifications"
        className="size-[46px] rounded-full border-[1.5px] border-[#d3d5d5] bg-teal-50 bg-clip-border text-teal-700 hover:bg-[#cddcdd] dark:border-[#2e3538] dark:bg-teal-900 dark:text-[#c2d3d4] dark:hover:bg-[#21393c]"
      >
        <BellIcon className="size-[18px]" />
      </Button>

      <ThemeSwitch />

      {actions}

      <Link href="#" aria-label={`Account: ${user.firstName}`} className="rounded-full">
        <Avatar className="size-[46px] after:hidden">
          <AvatarFallback className="border-[1.5px] border-white/70 bg-[linear-gradient(160deg,#698f93,#284346)] font-display text-[14px] font-semibold text-white">
            {user.initial}
          </AvatarFallback>
        </Avatar>
      </Link>
    </div>
  );
}
