import Link from "next/link";
import { ChevronLeft } from "lucide-react";

type PageTitleProps = {
  title: string;
  subtitle: string;
  backHref?: string;
  backLabel?: string;
};

export function PageTitle({
  title,
  subtitle,
  backHref = "/",
  backLabel = "All projects",
}: PageTitleProps) {
  return (
    <div className="flex flex-col gap-2.5">
      <Link
        href={backHref}
        className="inline-flex w-max items-center gap-1.5 text-[13px] text-white/84 no-underline hover:text-white"
      >
        <ChevronLeft aria-hidden className="size-[15px] flex-none" strokeWidth={2} />
        {backLabel}
      </Link>
      <div>
        <h1 className="font-display text-[40px] leading-[1.15] font-semibold tracking-[-0.02em] text-white">
          {title}
        </h1>
        <p className="mt-2.5 text-[15px] leading-[1.15] text-white/84">{subtitle}</p>
      </div>
    </div>
  );
}
