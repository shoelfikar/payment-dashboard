import { SearchX } from "lucide-react";

import { Notice } from "@/components/notice";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col p-5">
      <Notice
        icon={SearchX}
        title={<h1>Halaman tidak ditemukan</h1>}
        text="Periksa lagi alamatnya, atau kembali ke halaman sebelumnya."
      />
    </main>
  );
}
