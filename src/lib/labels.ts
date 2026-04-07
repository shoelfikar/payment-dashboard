import type { Attempt, AttemptStatus, PaymentStatus } from "./admin";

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
