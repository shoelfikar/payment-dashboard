import { Skeleton } from "@/components/ui/skeleton";

export function LoadingSlip() {
  return (
    <div
      role="status"
      className="grid gap-8 rounded-2xl bg-card p-6 ring-1 ring-border md:grid-cols-[1fr_20rem] md:p-8"
    >
      <h1 className="sr-only">Memuat pembayaran</h1>
      <div className="flex flex-col gap-3 md:justify-center">
        <Skeleton className="h-5 w-36" />
        <Skeleton className="h-11 w-56" />
      </div>
      <Skeleton className="aspect-square w-full max-w-80" />
    </div>
  );
}
