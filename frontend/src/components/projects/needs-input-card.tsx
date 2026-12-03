import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CardTitle } from "@/components/ui/card";
import { SurfaceCard } from "@/components/shell/surface-card";

type NeedsInputCardProps = {
  title: string;
  body: string;
  action: string;
  href: string;
};

export function NeedsInputCard({ title, body, action, href }: NeedsInputCardProps) {
  return (
    <SurfaceCard surface="glass-teal" className="relative gap-3 p-6">
      <div
        aria-hidden
        className="absolute -top-[90px] -right-20 size-[300px] rounded-full bg-[radial-gradient(circle,rgba(220,231,232,0.35),rgba(220,231,232,0)_70%)]"
      />
      <CardTitle className="relative font-display text-[24px] leading-[1.25] font-medium">
        {title}
      </CardTitle>
      <p className="relative max-w-[300px] text-[14px] text-teal-50">
        {body}
      </p>
      <div className="grow" />
      <div className="relative">
        <Button
          nativeButton={false}
          render={<Link href={href} />}
          className="h-10 rounded-full border-0 bg-white px-5 text-[13px] leading-[normal] font-semibold text-teal-700 hover:bg-white/90 dark:bg-[#20262a] dark:text-[#f5f5f2] dark:hover:bg-[#2a3134]"
        >
          {action}
        </Button>
      </div>
    </SurfaceCard>
  );
}
