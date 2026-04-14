"use client";

import { RotateCw, ServerCrash } from "lucide-react";

import { Notice } from "@/components/notice";
import { Button } from "@/components/ui/button";

export default function AdminError({ retry }: { retry: () => void }) {
  return (
    <Notice
      role="alert"
      icon={ServerCrash}
      title={<h1>Data belum bisa dimuat</h1>}
      text="Pembayaran pelanggan tetap berjalan. Coba muat lagi sebentar lagi."
    >
      <Button onClick={retry}>
        <RotateCw aria-hidden />
        Muat lagi
      </Button>
    </Notice>
  );
}
