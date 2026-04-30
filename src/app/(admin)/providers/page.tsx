import type { Metadata } from "next";
import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { fetchAdmin, type MethodSettings } from "@/lib/admin";

import { MethodCard } from "./method-card";

export const metadata: Metadata = { title: "Provider" };

export default function ProvidersPage() {
  return (
    <>
      <div>
        <h1 tabIndex={-1} className="text-2xl font-bold [font-stretch:112%]">
          Provider
        </h1>
        <p className="mt-1 max-w-prose text-base text-muted-foreground">
          Pembayaran baru memakai provider pertama yang menyala. Perubahan
          langsung tersimpan, dan pembayaran yang sudah berjalan tetap di
          provider-nya.
        </p>
      </div>
      <Suspense fallback={<Loading />}>
        <Methods />
      </Suspense>
    </>
  );
}

async function Methods() {
  const { methods } = await fetchAdmin<{ methods: MethodSettings[] }>(
    "/methods",
  );
  return methods.map((m) => <MethodCard key={m.method} settings={m} />);
}

function Loading() {
  return (
    <div role="status" className="flex flex-col gap-4">
      <span className="sr-only">Memuat pengaturan provider</span>
      {Array.from({ length: 3 }, (_, i) => (
        <div
          key={i}
          className="flex flex-col gap-4 rounded-xl bg-card p-4 ring-1 ring-border md:p-5"
        >
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
        </div>
      ))}
    </div>
  );
}
