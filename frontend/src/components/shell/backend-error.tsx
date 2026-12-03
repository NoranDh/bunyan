import { SurfaceCard } from "./surface-card";

/** Shown in place of a page's content when the backend can't be reached or returns an error. */
export function BackendError({ message }: { message?: string }) {
  return (
    <SurfaceCard surface="glass" className="mt-[30px] max-w-[560px] gap-2 px-[22px] py-5">
      <b className="text-[15px] font-semibold text-foreground">Can&apos;t load this page</b>
      <p className="text-[13px] text-muted-foreground">
        {message ?? "Bunyan's backend isn't reachable. Start it on port 8000 and reload."}
      </p>
    </SurfaceCard>
  );
}
