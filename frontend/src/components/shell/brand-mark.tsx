import Image from "next/image";
import { cn } from "@/lib/utils";

type BrandMarkProps = {
  variant: "overview" | "rail";
  className?: string;
};

export function BrandMark({ variant, className }: BrandMarkProps) {
  if (variant === "overview") {
    return (
      <span
        className={cn(
          "grid size-12 place-items-center rounded-full border border-[rgba(245,245,242,0.25)] bg-[linear-gradient(145deg,#577F84,#375A5E)]",
          className
        )}
      >
        <Image
          src="/brand/bunyan-mark.png"
          alt="Bunyan"
          width={200}
          height={239}
          priority
          className="block h-[26px] w-[22px] object-contain"
        />
      </span>
    );
  }

  return (
    <span
      aria-label="Bunyan"
      className={cn(
        "flex size-[46px] items-center justify-center rounded-full border-[1.5px] border-white/55 bg-[linear-gradient(160deg,#87a3a6,#375a5e)]",
        className
      )}
    >
      <Image
        src="/brand/bunyan-mark.png"
        alt="Bunyan"
        width={200}
        height={239}
        priority
        className="block h-6 w-auto"
      />
    </span>
  );
}
