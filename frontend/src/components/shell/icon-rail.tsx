import Link from "next/link";
import {
  CalendarIcon,
  ChatIcon,
  DashboardIcon,
  HomeIcon,
  ListIcon,
  PackageIcon,
  PlusIcon,
  SettingsIcon,
  type ShellIcon,
} from "./shell-icons";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { BrandMark } from "./brand-mark";

export type RailPage = "all-projects" | "new-project" | "chat" | "dashboard";

type RailLink = {
  label: string;
  href: string;
  icon: ShellIcon;
  page?: RailPage;
};

const topLinks: RailLink[] = [
  { label: "All projects", href: "/", icon: HomeIcon, page: "all-projects" },
  { label: "New project", href: "/projects/new", icon: PlusIcon, page: "new-project" },
];

const projectPages: RailLink[] = [
  { label: "Dashboard", href: "/dashboard", icon: DashboardIcon, page: "dashboard" },
  { label: "To-do list", href: "/todo", icon: ListIcon },
  { label: "Procurement", href: "/procurement", icon: PackageIcon },
  { label: "Schedule", href: "/schedule", icon: CalendarIcon },
];

const chatPages: RailLink[] = [
  ...projectPages,
  { label: "Chat", href: "/chat", icon: ChatIcon, page: "chat" },
];

const railButton =
  "size-11 rounded-full border-0 bg-teal-50 text-teal-800 hover:bg-[#cddcdd] disabled:opacity-40 dark:bg-teal-900 dark:text-[#f5f5f2] dark:hover:bg-[#21393c]";
const railButtonActive =
  "bg-teal-800 text-white hover:bg-teal-800 dark:bg-[#87a3a6] dark:text-[#080a0b] dark:hover:bg-[#87a3a6]";

function RailIcon({ icon: Icon }: { icon: ShellIcon }) {
  return <Icon className="size-[18px]" />;
}

type IconRailProps = {
  current: RailPage;
  projectPagesDisabled?: boolean;
  action?: React.ReactNode;
};

export function IconRail({ current, projectPagesDisabled = false, action }: IconRailProps) {
  const isChat = current === "chat" || current === "dashboard";
  const visibleTopLinks = isChat ? topLinks.slice(0, 1) : topLinks;
  const pageLinks = chatPages;
  const pagesDisabled = projectPagesDisabled && !isChat;

  return (
    <aside className="rail-animate glass-rail dark:border-white/10 dark:bg-[rgba(23,27,29,0.55)] flex flex-[0_0_72px] flex-col items-center gap-3 py-3.5">
      <BrandMark variant="rail" />

      {visibleTopLinks.map((link) => {
        const active = link.page === current;
        return (
          <Button
            key={link.label}
            nativeButton={false}
            render={<Link href={link.href} />}
            aria-label={link.label}
            aria-current={active ? "page" : undefined}
            className={cn(railButton, active && railButtonActive)}
          >
            <RailIcon icon={link.icon} />
          </Button>
        );
      })}

      <Separator className="bg-[#d6dfdf] dark:bg-[#2a3134] data-horizontal:h-[1.5px] data-horizontal:w-7" />

      <nav
        aria-label={
          pagesDisabled
            ? "Project pages (available after the project is built)"
            : "Project pages"
        }
        className="flex flex-col items-center gap-3"
      >
        {pageLinks.map((link) =>
          pagesDisabled ? (
            <Button
              key={link.label}
              disabled
              aria-label={`${link.label} (available after build)`}
              className={railButton}
            >
              <RailIcon icon={link.icon} />
            </Button>
          ) : (
            <Button
              key={link.label}
              nativeButton={false}
              render={<Link href={link.href} />}
              aria-label={link.label}
              aria-current={link.page === current ? "page" : undefined}
              className={cn(railButton, link.page === current && railButtonActive)}
            >
              <RailIcon icon={link.icon} />
            </Button>
          )
        )}
      </nav>

      <div className="flex-auto" />

      {action}

      <Button
        nativeButton={false}
        render={<Link href="#" />}
        aria-label="Settings"
        className={railButton}
      >
        <RailIcon icon={SettingsIcon} />
      </Button>
    </aside>
  );
}
