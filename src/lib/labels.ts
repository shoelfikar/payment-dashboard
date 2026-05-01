import type {
  Attempt,
  AttemptStatus,
  PaymentStatus,
  Refund,
  RefundStatus,
  Review,
} from "./admin";

export const paymentStatuses: Record<PaymentStatus, string> = {
  open: "Menunggu bayar",
  paid: "Lunas",
  expired: "Kedaluwarsa",
};

export const attemptStatuses: Record<AttemptStatus, string> = {
  sending: "Sedang dikirim",
  unknown: "Belum diketahui",
  pending: "Menunggu bayar",
  paid: "Dibayar",
  failed: "Gagal",
  expired: "Kedaluwarsa",
  not_created: "Tidak dibuat",
};

export const refundStatuses: Record<RefundStatus, string> = {
  sending: "Sedang dikirim",
  unknown: "Belum diketahui",
  pending: "Diproses provider",
  succeeded: "Berhasil",
  failed: "Gagal",
  needs_review: "Perlu keputusan",
};

export const reviewReasons: Record<Review["reason"], string> = {
  extra_payment: "Pesanan ini sudah lunas dengan pembayaran lain.",
  wrong_amount: "Jumlahnya berbeda dari tagihan.",
};

export const methods: Record<string, string> = {
  qris: "QRIS",
  va: "Virtual account",
  ovo: "OVO",
  dana: "DANA",
  shopeepay: "ShopeePay",
};

export const providers: Record<string, string> = {
  xendit: "Xendit",
  midtrans: "Midtrans",
  doku: "DOKU",
};

/** Payments that we never saw paid in the sandbox of the provider. */
const untested: Record<string, string[]> = {
  midtrans: ["qris", "ovo", "dana", "shopeepay"],
  doku: ["qris"],
};

export const isUntested = (a: Pick<Attempt, "provider" | "method">) =>
  Boolean(untested[a.provider]?.includes(a.method));

/** Why refunds of a method cannot be switched on. */
export const noRefunds = (method: string) =>
  ({
    va: "Virtual account tidak mendukung refund lewat API.",
    ovo: "OVO sekali bayar tidak mendukung refund di sistem ini.",
  })[method] ?? "Refund metode ini belum tersedia di provider ini.";

/** What happened to a credential. Its value is never known here. */
export const credentialActions: Record<string, string> = {
  added: "Ditambahkan",
  replaced: "Diganti",
  removed: "Dihapus",
  kept: "Tetap sama",
  stored: "Disimpan ulang, nilai lamanya tidak bisa dibaca",
};

/** What happened to an attempt, for an admin who looks into a problem. */
export function explainAttempt(a: Attempt, payment: PaymentStatus): string {
  switch (a.status) {
    case "sending":
      return "Permintaan sedang dikirim ke provider.";
    case "unknown":
      return "Jawaban provider tidak sampai. Sistem masih mencari transaksinya, jadi percobaan ini belum tentu gagal.";
    case "not_created":
      return {
        not_sent: "Permintaan tidak sampai ke provider.",
        rejected: "Provider menolak permintaan.",
        not_found: "Transaksi tidak pernah ditemukan di provider.",
      }[a.not_created_reason ?? "not_found"];
  }
  const found = a.unknown_at
    ? "Jawaban provider sempat hilang, lalu transaksinya ditemukan. "
    : "";
  switch (a.status) {
    case "pending":
      return found + "Transaksi sudah dibuat dan menunggu uang dari pelanggan.";
    case "failed":
      return found + "Provider menyatakan pembayarannya gagal.";
    case "expired":
      return found + "Tidak dibayar sampai batas waktu.";
    case "paid":
      // Money of the right amount always settles the payment.
      return payment === "paid"
        ? found + "Uang dari percobaan ini sudah diterima."
        : found + "Uang diterima, tetapi jumlahnya berbeda dari pesanan.";
  }
}

export function explainRefund(f: Refund): string {
  if (f.decision) {
    return f.status === "succeeded"
      ? "Admin menyatakan uangnya sudah dikembalikan."
      : "Admin menyatakan uangnya tidak dikembalikan.";
  }
  return {
    sending: "Permintaan sedang dikirim ke provider.",
    unknown:
      "Jawaban provider tidak sampai. Sistem mencocokkannya dengan daftar refund di provider, dan tidak mengirimnya lagi.",
    pending: "Provider sedang mengembalikan uangnya.",
    succeeded: "Uang sudah dikembalikan ke pelanggan.",
    failed: "Provider tidak mengembalikan uangnya.",
    needs_review:
      "Refund ini tidak ada di daftar provider setelah 24 jam, jadi admin perlu memutuskan hasilnya.",
  }[f.status];
}
