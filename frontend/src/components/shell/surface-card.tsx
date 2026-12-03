import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const surfaces = {
  glass:
    "border border-white/65 bg-white/42 shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_10px_30px_rgba(23,42,44,0.08)] backdrop-blur-[22px] backdrop-saturate-150 dark:border-white/9 dark:bg-transparent dark:bg-[linear-gradient(155deg,rgba(40,48,52,0.72),rgba(23,27,29,0.52))] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_18px_40px_rgba(0,0,0,0.38)]",
  "glass-teal":
    "border border-[rgba(220,231,232,0.35)] bg-transparent bg-[linear-gradient(150deg,rgba(71,113,118,0.72)_0%,rgba(40,67,70,0.78)_60%,rgba(23,42,44,0.85)_100%)] text-[#F5F5F2] shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_10px_30px_rgba(23,42,44,0.18)] backdrop-blur-[22px] backdrop-saturate-150",
  "glass-card":
    "border border-white/65 bg-transparent bg-[linear-gradient(155deg,rgba(255,255,255,0.58)_0%,rgba(255,255,255,0.50)_100%)] text-[13px] text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.85),inset_0_-1px_0_rgba(255,255,255,0.25),0_18px_40px_rgba(23,42,44,0.12)] backdrop-blur-[22px] backdrop-saturate-150 dark:border-white/9 dark:bg-[linear-gradient(155deg,rgba(40,48,52,0.72),rgba(23,27,29,0.52))] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_18px_40px_rgba(0,0,0,0.38)]",
  highlight:
    "border-[1.5px] border-white/22 bg-transparent bg-[linear-gradient(140deg,rgba(23,42,44,0.94),rgba(71,113,118,0.86))] text-[13px] text-white shadow-[0_18px_44px_rgba(23,42,44,0.28)]",
} as const;

type SurfaceCardProps = React.ComponentProps<typeof Card> & {
  surface: keyof typeof surfaces;
};

export function SurfaceCard({ surface, className, ...props }: SurfaceCardProps) {
  return (
    <Card
      className={cn(
        "gap-0 rounded-[22px] py-0 text-[15px] ring-0",
        surfaces[surface],
        surface === "glass-card" || surface === "highlight" ? "leading-[1.45]" : null,
        className
      )}
      {...props}
    />
  );
}
