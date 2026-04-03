"use client";

import { Button } from "@/components/ui/button";

export default function PaymentsError({ retry }: { retry: () => void }) {
  return (
    <div role="alert" className="flex max-w-md flex-col items-start gap-4">
      <h1 className="text-2xl font-bold">Data pembayaran belum bisa dimuat</h1>
      <p>Pembayaran pelanggan tetap berjalan. Coba muat lagi sebentar lagi.</p>
      <Button onClick={retry} className="h-9">
        Muat lagi
      </Button>
    </div>
  );
}
