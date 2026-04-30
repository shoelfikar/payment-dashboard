"use server";

import {
  postAdmin,
  type MethodSettings,
  type Refund,
  type Route,
} from "@/lib/admin";
import { formatRupiah } from "@/lib/format";
import { explainRefund } from "@/lib/labels";

/** done replaces the form, and error stands below its fields. */
export type ActionResult = { done?: string; error?: string };

const text = (form: FormData, name: string) =>
  String(form.get(name) ?? "").trim();
const part = (form: FormData, name: string) =>
  encodeURIComponent(text(form, name));

const noNote = { error: "Tulis catatannya dulu." };
const reload = "Tutup formulir ini, lalu muat ulang halaman.";

const errors: Record<string, string> = {
  request_in_progress: "Refund dari formulir ini masih dikirim. Tunggu sebentar, lalu kirim lagi.",
  refund_in_progress: `Refund lain untuk uang ini belum selesai. ${reload}`,
  refund_not_ready: "Provider belum siap mengembalikan uang ini. Coba lagi sebentar.",
  refund_too_large: `Jumlahnya melebihi sisa yang bisa dikembalikan. ${reload}`,
  full_refund_only: "Provider ini hanya mengembalikan seluruh uangnya. Tulis jumlah penuhnya, lalu kirim lagi.",
  refunds_off: "Refund untuk metode ini dimatikan di halaman Provider. Nyalakan lagi di sana, lalu kirim lagi.",
  not_supported: "Provider ini belum bisa dinyalakan untuk metode itu. Muat ulang halaman untuk melihat alasannya.",
  not_refundable: "Uang ini tidak bisa dikembalikan dari sini.",
  handled_outside: "Admin lain sudah menangani uang ini di luar sistem.",
  idempotency_key_reused: `Refund dari formulir ini sudah dibuat dengan jumlah lain. ${reload}`,
  refund_not_in_review: `Refund ini tidak menunggu keputusan lagi. ${reload}`,
  review_done: `Tinjauan ini sudah selesai. ${reload}`,
  providers_unavailable: "Provider belum menjawab. Uang belum dikembalikan. Coba lagi sebentar.",
};

async function explainError(res: Response, unknown: string) {
  const body = await res.json().catch(() => null);
  return { error: errors[body?.error?.code] ?? unknown };
}

export async function createRefund(form: FormData): Promise<ActionResult> {
  // "10.000" and "10000", but not "10.5", which would become 105.
  const typed = text(form, "amount");
  const amount = /^(\d{1,3}(\.\d{3})+|\d+)$/.test(typed)
    ? Number(typed.replaceAll(".", ""))
    : 0;
  if (!amount || !Number.isSafeInteger(amount)) {
    return { error: "Tulis jumlahnya dengan angka bulat, misalnya 10.000." };
  }
  const res = await postAdmin(
    `/payments/${part(form, "payment")}/refunds`,
    { amount_idr: amount, attempt_id: text(form, "attempt") },
    { "Idempotency-Key": text(form, "key") },
  );
  if (!res.ok) {
    return explainError(
      res,
      "Hasil refund belum diketahui. Kirim lagi dari formulir ini. Uangnya tidak akan dikembalikan dua kali.",
    );
  }
  const refund: Refund = await res.json();
  return { done: `Refund ${formatRupiah(refund.amount_idr)}. ${explainRefund(refund)}` };
}

export async function closeReview(form: FormData): Promise<ActionResult> {
  const note = text(form, "note");
  if (!note) return noNote;
  const res = await postAdmin(`/reviews/${part(form, "review")}/done`, { note });
  if (!res.ok) return explainError(res, "Catatan belum tersimpan. Coba lagi sebentar.");
  return { done: "Tinjauan ditandai selesai, dan catatannya tersimpan." };
}

export async function decideRefund(form: FormData): Promise<ActionResult> {
  const note = text(form, "note");
  const status = text(form, "status");
  if (status !== "succeeded" && status !== "failed") {
    return { error: "Pilih hasil refund ini dulu." };
  }
  if (!note) return noNote;
  const res = await postAdmin(
    `/payments/${part(form, "payment")}/refunds/${part(form, "refund")}/decision`,
    { status, note },
  );
  if (!res.ok) return explainError(res, "Keputusan belum tersimpan. Coba lagi sebentar.");
  return { done: "Keputusan dan catatannya tersimpan." };
}

/** Saves the order and the switches of one method. */
export async function updateMethod(
  method: string,
  routes: Route[],
): Promise<{ saved?: MethodSettings; error?: string }> {
  const res = await postAdmin(`/methods/${encodeURIComponent(method)}`, {
    providers: routes.map(({ provider, payments, refunds }) => ({
      provider,
      payments,
      refunds,
    })),
  });
  if (!res.ok) {
    return explainError(
      res,
      "Perubahan ini mungkin belum tersimpan. Muat ulang halaman untuk memeriksanya.",
    );
  }
  return { saved: await res.json() };
}
