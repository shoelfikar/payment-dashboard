"use client";

import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState } from "react";

import type { Checkout } from "@/lib/checkout";

const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});
const deadline = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: "Asia/Jakarta",
});

const messages: Record<Checkout["state"], { title: string; text: string }> = {
  ready: {
    title: "Pindai untuk membayar",
    text: "Buka aplikasi bank atau e-wallet, pilih QRIS, lalu pindai kode ini.",
  },
  preparing: {
    title: "Menyiapkan kode QRIS",
    text: "Kode muncul di sini tanpa memuat ulang halaman.",
  },
  paid: {
    title: "Pembayaran diterima",
    text: "Pesanan ini sudah lunas. Anda bisa menutup halaman ini.",
  },
  expired: {
    title: "Waktu bayar sudah habis",
    text: "Jangan bayar dengan kode lama. Kalau Anda sudah membayar, halaman ini berubah setelah pembayarannya tercatat.",
  },
  unavailable: {
    title: "Kode pembayaran tidak tersedia",
    text: "Hubungi penjual dan sebutkan nomor pesanan Anda.",
  },
};

export function PaymentSlip({
  token,
  initial,
}: {
  token: string;
  initial: Checkout | null;
}) {
  const { checkout, offline } = useCheckout(token, initial);

  useEffect(() => {
    // The customer may be looking at another tab.
    if (checkout?.state === "paid") document.title = "Lunas";
  }, [checkout?.state]);

  if (!checkout) {
    return (
      <div className="flex max-w-md flex-col gap-3">
        <h1 className="text-3xl font-bold">Pembayaran belum bisa dimuat</h1>
        <p role="status">Kami mencoba lagi setiap beberapa detik.</p>
      </div>
    );
  }

  const { state } = checkout;
  const amount = rupiah.format(checkout.amount_idr);
  return (
    <div className="grid gap-6 md:grid-cols-[1fr_22rem] md:grid-rows-2 md:gap-x-16">
      <div className="flex min-w-0 flex-col gap-6 md:self-end">
        <div className="flex flex-col gap-1">
          <p className="wrap-anywhere text-ink-soft">
            Pesanan {checkout.order_reference}
          </p>
          <h1 className="text-4xl font-bold tracking-tight tabular-nums [font-stretch:112%] md:text-5xl">
            {amount}
          </h1>
        </div>
        <div role="status" className="flex max-w-md flex-col gap-1">
          <p className="text-xl font-semibold">{messages[state].title}</p>
          <p>{messages[state].text}</p>
        </div>
      </div>
      <div className="aspect-square w-full max-w-88 self-center empty:hidden md:col-start-2 md:row-span-2 md:row-start-1">
        {state === "ready" && (
          <QRCodeSVG
            value={checkout.qr_string ?? ""}
            title={`Kode QRIS untuk membayar ${amount}`}
            level="M"
            marginSize={4}
            className="size-full"
          />
        )}
        {state === "preparing" && <EmptyCode />}
        {state === "paid" && (
          <div className="grid size-full place-items-center bg-white">
            {/* The text beside it already says this. */}
            <p
              aria-hidden
              className="-rotate-9 animate-stamp rounded-lg border-8 border-stamp px-4 py-1 text-5xl font-black text-stamp [font-stretch:125%]"
            >
              LUNAS
            </p>
          </div>
        )}
      </div>
      <div className="flex max-w-md flex-col">
        {/* It stays in the page, so screen readers announce a new message. */}
        <div role="status">
          {offline && (
            <p className="mb-3 font-semibold">
              Status belum bisa diperiksa. Kami terus mencoba lagi.
            </p>
          )}
        </div>
        {state === "ready" && (
          <>
            {/* Browsers and Node may write the same date differently. */}
            <p suppressHydrationWarning>
              Bayar sebelum {deadline.format(new Date(checkout.expires_at))} WIB
            </p>
            <p className="mt-3 text-ink-soft md:hidden">
              Membayar dari ponsel ini? Simpan tangkapan layar, lalu pilih
              gambarnya dari galeri di aplikasi Anda.
            </p>
          </>
        )}
      </div>
    </div>
  );
}

/** The three corner squares that every QR code has. */
function EmptyCode() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 29 29"
      className="size-full bg-white text-carbon-deep motion-safe:animate-pulse"
    >
      {["4 4", "18 4", "4 18"].map((corner) => (
        <g key={corner} transform={`translate(${corner})`}>
          <path d="M.5.5h6v6h-6z" fill="none" stroke="currentColor" />
          <path d="M2 2h3v3H2z" fill="currentColor" />
        </g>
      ))}
    </svg>
  );
}

/** Asks for the state until the payment is paid. */
function useCheckout(token: string, initial: Checkout | null) {
  const [checkout, setCheckout] = useState(initial);
  const [failures, setFailures] = useState(initial ? 0 : 2);
  const state = checkout?.state;

  useEffect(() => {
    if (state === "paid") return;
    // Money can still arrive in the other two states, but rarely does.
    const wait = state === "expired" || state === "unavailable" ? 30_000 : 3_000;
    const stop = new AbortController();
    let timer: ReturnType<typeof setTimeout>;

    async function check() {
      clearTimeout(timer);
      if (document.hidden) return; // becoming visible starts it again
      try {
        const res = await fetch(`/pay/${token}/status`, {
          cache: "no-store",
          signal: AbortSignal.any([stop.signal, AbortSignal.timeout(10_000)]),
        });
        if (!res.ok) throw new Error(`status ${res.status}`);
        const next = (await res.json()) as Checkout;
        if (stop.signal.aborted) return;
        setCheckout(next);
        setFailures(0);
      } catch {
        if (stop.signal.aborted) return;
        setFailures((n) => n + 1);
      }
      clearTimeout(timer);
      timer = setTimeout(check, wait);
    }

    timer = setTimeout(check, wait);
    document.addEventListener("visibilitychange", check);
    return () => {
      stop.abort();
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [token, state]);

  // One failed request is common on a phone and needs no message.
  return { checkout, offline: failures > 1 };
}
