import { SearchX } from "lucide-react";

import { Notice } from "@/components/notice";

export default function NotFound() {
  return (
    <Notice
      icon={SearchX}
      title={<h1>Halaman bayar tidak ditemukan</h1>}
      text="Buka lagi tautan dari penjual, dan pastikan alamatnya lengkap."
    />
  );
}
