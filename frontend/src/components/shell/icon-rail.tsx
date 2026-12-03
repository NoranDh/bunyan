import Link from "next/link";
import {
  Calendar,
  House,
  LayoutDashboard,
  List,
  MessageSquare,
  Package,
  Plus,
  Settings,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { BrandMark } from "./brand-mark";

export type RailPage = "all-projects" | "new-project" | "chat";

type RailLink = {
  label: string;
  href: string;
  icon: LucideIcon;
  page?: RailPage;
};

const topLinks: RailLink[] = [
  { label: "All projects", href: "/", icon: House, page: "all-projects" },
  { label: "New project", href: "/projects/new", icon: Plus, page: "new-project" },
];

const projectPages: RailLink[] = [
  { label: "Dashboard", href: "#", icon: LayoutDashboard },
  { label: "To-do list", href: "/todo", icon: List },
  { label: "Procurement", href: "/procurement", icon: Package },
  { label: "Schedule", href: "/schedule", icon: Calendar },
];

const chatPages: RailLink[] = [
  ...projectPages,
  { label: "Chat", href: "/chat", icon: MessageSquare, page: "chat" },
];

const railButton =
  "size-11 rounded-full border-0 bg-teal-50 text-teal-800 hover:bg-[#cddcdd] disabled:opacity-40";
const railButtonActive = "bg-teal-800 text-white hover:bg-teal-800";

function RailIcon({ icon: Icon }: { icon: LucideIcon }) {
  return <Icon aria-hidden className="size-[18px]" strokeWidth={1.7} />;
}

type IconRailProps = {
  current: RailPage;
  projectPagesDisabled?: boolean;
};

export function IconRail({ current, projectPagesDisabled = false }: IconRailProps) {
  const isChat = current === "chat";
  const visibleTopLinks = isChat ? topLinks.slice(0, 1) : topLinks;
  const pageLinks = isChat ? chatPages : projectPages;
  const pagesDisabled = projectPagesDisabled && !isChat;

  return (
    <aside className="glass-rail flex flex-[0_0_72px] flex-col items-center gap-3 py-3.5">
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

      <Separator className="bg-[#d6dfdf] data-horizontal:h-[1.5px] data-horizontal:w-7" />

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

      <Button
        nativeButton={false}
        render={<Link href="#" />}
        aria-label="Settings"
        className={railButton}
      >
        <RailIcon icon={Settings} />
      </Button>
    </aside>
  );
}
