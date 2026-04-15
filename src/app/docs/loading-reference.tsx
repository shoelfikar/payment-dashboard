import { Skeleton } from "@/components/ui/skeleton";

export function Loading() {
  return (
    <main className="flex flex-1 bg-card">
      <div className="hidden w-72 shrink-0 flex-col gap-3 border-r p-4 lg:flex">
        {Array.from({ length: 8 }, (_, i) => (
          <Skeleton key={i} className="h-7" />
        ))}
      </div>
      <div className="flex w-full max-w-3xl flex-col gap-4 p-6 md:p-12">
        <h1 className="text-2xl font-bold [font-stretch:112%]">
          Dokumentasi API
        </h1>
        <p role="status" className="sr-only">
          Memuat dokumentasi
        </p>
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-4/5" />
        <Skeleton className="h-48 w-full" />
      </div>
    </main>
  );
}
