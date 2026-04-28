"use client";

import {
  CircleCheck,
  CircleX,
  CloudOff,
  Landmark,
  LoaderCircle,
  ScanLine,
  Smartphone,
  TimerOff,
  Wallet as WalletIcon,
  type LucideIcon,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState } from "react";

import { Notice } from "@/components/notice";
import type { Checkout } from "@/lib/checkout";
import { formatDeadline, formatRupiah } from "@/lib/format";
import { methods } from "@/lib/labels";

import { LockNotice, TimeLeft } from "./lock";
import { OvoSteps } from "./ovo";
import { VirtualAccount, VirtualAccountSkeleton } from "./virtual-account";
import { Wallet, WalletSkeleton } from "./wallet";

type Message = { title: string; text: string; icon: LucideIcon; look: string };

const messages: Record<Checkout["state"], Message> = {
  ready: {
    title: "Pindai untuk membayar",
    text: "Buka aplikasi bank atau e-wallet, pilih QRIS, lalu pindai kode ini.",
    icon: ScanLine,
    look: "bg-info-soft text-info",
  },
  preparing: {
    title: "Menyiapkan kode QRIS",
    text: "Kode muncul di sini tanpa memuat ulang halaman.",
    icon: LoaderCircle,
    look: "bg-info-soft text-info",
  },
  paid: {
    title: "Pembayaran diterima",
    text: "Pesanan ini sudah lunas. Anda bisa menutup halaman ini.",
    icon: CircleCheck,
    look: "bg-success-soft text-success",
  },
  expired: {
    title: "Waktu bayar sudah habis",
    text: "Jangan bayar dengan kode, nomor, atau tautan lama. Kalau Anda sudah membayar, halaman ini berubah setelah pembayarannya tercatat.",
    icon: TimerOff,
    look: "bg-muted text-muted-foreground",
  },
  unavailable: {
    title: "Cara bayar ini tidak tersedia lagi",
    text: "Hubungi penjual dan sebutkan nomor pesanan Anda.",
    icon: CircleX,
    look: "bg-danger-soft text-danger",
  },
};

const vaMessages: Partial<typeof messages> = {
  ready: {
    title: "Transfer untuk membayar",
    text: "Buka aplikasi atau ATM BCA, pilih transfer ke BCA Virtual Account, lalu masukkan nomor ini. Jumlahnya harus tepat.",
    icon: Landmark,
    look: "bg-info-soft text-info",
  },
  preparing: {
    title: "Menyiapkan virtual account",
    text: "Nomor muncul di sini tanpa memuat ulang halaman.",
    icon: LoaderCircle,
    look: "bg-info-soft text-info",
  },
};

const ovoMessages: Partial<typeof messages> = {
  ready: {
    title: "Setujui di aplikasi OVO",
    text: "Kami sudah mengirim permintaan pembayaran ke ponsel Anda. Status di halaman ini berubah sendiri setelah Anda membayar.",
    icon: Smartphone,
    look: "bg-info-soft text-info",
  },
  // OVO may have asked the customer although its answer to us got lost.
  preparing: {
    title: "Menghubungi OVO",
    text: "Kalau permintaan pembayaran sudah muncul di ponsel Anda, setujui di sana. Status di halaman ini berubah sendiri.",
    icon: LoaderCircle,
    look: "bg-info-soft text-info",
  },
};

// OVO stops asking before the lock ends, but its answer may still come.
const ovoEnded: Message = {
  title: "Permintaan OVO sudah berakhir",
  text: "Kami masih memastikan hasilnya. Kalau Anda sudah menyetujui pembayaran, jangan bayar lagi. Status di halaman ini berubah sendiri.",
  icon: TimerOff,
  look: "bg-muted text-muted-foreground",
};

function walletMessages(
  name: string,
  returned: boolean,
): Partial<typeof messages> {
  return {
    ready: returned
      ? {
          title: "Memeriksa pembayaran",
          text: `Kami menunggu kabar dari ${name}. Kalau Anda sudah menyetujui pembayaran, jangan bayar lagi. Status di halaman ini berubah sendiri.`,
          icon: LoaderCircle,
          look: "bg-info-soft text-info",
        }
      : {
          title: `Lanjutkan ke ${name}`,
          text: `Setujui pembayaran di ${name}. Setelah itu Anda kembali ke halaman ini.`,
          icon: WalletIcon,
          look: "bg-info-soft text-info",
        },
    preparing: {
      title: `Menyiapkan tautan ${name}`,
      text: "Tombol bayar muncul di sini tanpa memuat ulang halaman.",
      icon: LoaderCircle,
      look: "bg-info-soft text-info",
    },
  };
}

export function PaymentSlip({
  token,
  initial,
  returned = false,
}: {
  token: string;
  initial: Checkout | null;
  /** The customer comes back from a wallet. It says nothing about the money. */
  returned?: boolean;
}) {
  const { checkout, offline } = useCheckout(token, initial);

  useEffect(() => {
    // The customer may be looking at another tab.
    if (checkout?.state === "paid") document.title = "Lunas";
  }, [checkout?.state]);

  if (!checkout) {
    return (
      <Notice
        icon={CloudOff}
        title={<h1>Pembayaran belum bisa dimuat</h1>}
        text={<p role="status">Kami mencoba lagi setiap beberapa detik.</p>}
      />
    );
  }

  const { state, virtual_account: account, locked_until: lock } = checkout;
  const isVA = checkout.method === "va";
  const isQRIS = checkout.method === "qris";
  const isOVO = checkout.method === "ovo";
  const wallet =
    checkout.method && !isVA && !isQRIS && !isOVO
      ? methods[checkout.method]
      : null;
  const amount = formatRupiah(checkout.amount_idr);
  const { title, text, icon: Icon, look } =
    (lock && state === "unavailable" && ovoEnded) ||
    (isVA && vaMessages[state]) ||
    (isOVO && ovoMessages[state]) ||
    (wallet && walletMessages(wallet, returned)[state]) ||
    messages[state];
  const msUntil = (time: string) =>
    Date.parse(time) - Date.parse(checkout.server_time ?? "");
  const hasCode = state !== "expired" && state !== "unavailable";
  return (
    <div
      className={`mx-auto w-full gap-6 rounded-2xl bg-card p-6 ring-1 ring-border md:p-8 ${
        hasCode
          ? "grid md:grid-cols-[1fr_20rem] md:grid-rows-[1fr_auto_auto_1fr] md:gap-x-12"
          : "flex max-w-lg flex-col"
      }`}
    >
      <div className="flex min-w-0 flex-col gap-6 md:row-start-2">
        <div className="flex flex-col gap-1">
          <p className="wrap-anywhere text-muted-foreground">
            Pesanan {checkout.order_reference}
          </p>
          <h1 className="text-4xl font-bold tracking-tight tabular-nums [font-stretch:112%]">
            {amount}
          </h1>
        </div>
        <div role="status" className="flex max-w-md gap-3">
          <span
            className={`grid size-10 shrink-0 place-items-center rounded-lg ${look}`}
          >
            <Icon aria-hidden className="size-5" />
          </span>
          <div className="flex flex-col gap-1">
            <p className="text-lg font-semibold">{title}</p>
            <p>{text}</p>
          </div>
        </div>
        {isOVO && lock && (
          // A date without seconds says too little about one minute, and on a
          // phone it must show without scrolling.
          <p className="font-medium tabular-nums">
            Setujui dalam{" "}
            <TimeLeft
              key={checkout.expires_at}
              msLeft={msUntil(checkout.expires_at)}
            />
          </p>
        )}
      </div>
      {hasCode && (
        <div
          className={`w-full justify-self-center md:col-start-2 md:row-span-4 md:row-start-1 ${
            isVA || isOVO || wallet ? "self-center" : "aspect-square max-w-80"
          }`}
        >
          {isOVO && <OvoSteps amount={amount} />}
          {state === "ready" && account && <VirtualAccount {...account} />}
          {state === "ready" && wallet && (
            <Wallet
              name={wallet}
              url={checkout.redirect_url ?? ""}
              returned={returned}
            />
          )}
          {state === "ready" && isQRIS && (
            <QRCodeSVG
              value={checkout.qr_string ?? ""}
              title={`Kode QRIS untuk membayar ${amount}`}
              level="M"
              marginSize={4}
              className="size-full rounded-xl ring-1 ring-border"
            />
          )}
          {state === "preparing" &&
            !isOVO &&
            (isVA ? (
              <VirtualAccountSkeleton />
            ) : wallet ? (
              <WalletSkeleton />
            ) : (
              <EmptyCode />
            ))}
          {state === "paid" && (
            // The text beside it already says this.
            <div
              aria-hidden
              className="flex size-full flex-col items-center justify-center gap-3 rounded-xl bg-success-soft text-success"
            >
              <CircleCheck className="size-24 animate-pop stroke-[1.5]" />
              <p className="text-3xl font-bold [font-stretch:112%]">Lunas</p>
            </div>
          )}
        </div>
      )}
      <div className="flex max-w-md flex-col md:row-start-3">
        {/* It stays in the page, so screen readers announce a new message. */}
        <div role="status">
          {offline && (
            <p className="mb-3 font-semibold text-warning">
              Status belum bisa diperiksa. Kami terus mencoba lagi.
            </p>
          )}
        </div>
        {state === "ready" && !isOVO && (
          <>
            {/* Browsers and Node may write the same date differently. */}
            <p suppressHydrationWarning className="font-medium text-balance">
              Bayar sebelum {formatDeadline(checkout.expires_at)}
            </p>
            {isQRIS && (
              <p className="mt-3 text-muted-foreground md:hidden">
                Membayar dari ponsel ini? Simpan tangkapan layar, lalu pilih
                gambarnya dari galeri di aplikasi Anda.
              </p>
            )}
          </>
        )}
        {lock && (
          <div className="mt-4">
            <LockNotice key={lock} msLeft={msUntil(lock)} />
          </div>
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
      className="size-full rounded-xl text-border ring-1 ring-border motion-safe:animate-pulse"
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
  const locked = Boolean(checkout?.locked_until);

  useEffect(() => {
    if (state === "paid") return;
    // Money can still arrive in the other two states, but rarely does.
    const wait =
      !locked && (state === "expired" || state === "unavailable")
        ? 30_000
        : 3_000;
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
  }, [token, state, locked]);

  // One failed request is common on a phone and needs no message.
  return { checkout, offline: failures > 1 };
}
