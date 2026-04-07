import { SearchX } from "lucide-react";

import { Notice } from "@/components/notice";

export default function NotFound() {
  return (
    <Notice
      icon={SearchX}
      title={<h1>Pembayaran tidak ditemukan</h1>}
      text="Pastikan ID di alamat halaman ini lengkap."
    />
  );
}
