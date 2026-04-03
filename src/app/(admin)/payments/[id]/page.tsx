import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Status } from "@/components/status";
import { fetchAdmin, type Payment } from "@/lib/admin";
import { formatExact, formatRupiah } from "@/lib/format";
import {
  attemptStatuses,
  explainAttempt,
  methods,
  paymentStatuses,
  providers,
} from "@/lib/labels";

export const metadata: Metadata = { title: "Detail pembayaran" };

export default function PaymentPage({ params }: PageProps<"/payments/[id]">) {
  return (
    <>
      <Link
        href="/payments"
        className="self-start underline underline-offset-4"
      >
        Semua pembayaran
      </Link>
      <Suspense fallback={<p role="status">Memuat pembayaran</p>}>
        <Detail params={params} />
      </Suspense>
    </>
  );
}

async function Detail({ params }: Pick<PageProps<"/payments/[id]">, "params">) {
  const { id } = await params;
  const p = await fetchAdmin<Payment>(`/payments/${encodeURIComponent(id)}`);
  return (
    <div className="grid gap-10 lg:grid-cols-[23rem_1fr] lg:gap-12">
      <section className="flex flex-col gap-6">
        <div className="flex flex-col items-start gap-2">
          <h1 className="font-medium wrap-anywhere text-ink-soft">
            Pesanan {p.order_reference}
          </h1>
          <p className="text-4xl font-bold tracking-tight tabular-nums [font-stretch:112%]">
            {formatRupiah(p.amount_idr)}
          </p>
          <Status value={p.status} label={paymentStatuses[p.status]} />
        </div>
        <Facts
          facts={[
            ["Dibuat", formatExact(p.created_at)],
            ["Batas bayar", formatExact(p.expires_at)],
            ["ID pembayaran", <Code key="id">{p.id}</Code>],
          ]}
        />
        <a
          href={p.checkout_url}
          target="_blank"
          rel="noreferrer"
          className="self-start underline underline-offset-4"
        >
          Buka halaman bayar
        </a>
      </section>
      <section className="flex flex-col gap-5">
        <h2 className="text-xl font-bold">Riwayat percobaan</h2>
        <ol className="flex flex-col">
          {p.attempts.map((a, i) => (
            <li
              key={a.id}
              className="relative flex gap-4 pb-10 last:pb-0 not-last:before:absolute not-last:before:top-9 not-last:before:bottom-1 not-last:before:left-4 not-last:before:w-px not-last:before:bg-carbon-deep"
            >
              <span
                aria-hidden
                className="grid size-8 shrink-0 place-items-center rounded-full bg-carbon font-bold tabular-nums"
              >
                {i + 1}
              </span>
              <div className="flex min-w-0 flex-col gap-3 pt-1">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <h3 className="font-semibold">
                    {methods[a.method]} lewat {providers[a.provider]}
                  </h3>
                  <Status value={a.status} label={attemptStatuses[a.status]} />
                </div>
                <p className="max-w-prose">{explainAttempt(a, p.status)}</p>
                <Facts
                  facts={[
                    ["Dikirim", formatExact(a.created_at)],
                    a.unknown_at && ["Jawaban hilang", formatExact(a.unknown_at)],
                    a.status !== "not_created" && [
                      "Batas bayar",
                      formatExact(a.expires_at),
                    ],
                    ["Reference ID", <Code key="r">{a.reference_id}</Code>],
                    a.provider_transaction_id && [
                      `ID di ${providers[a.provider]}`,
                      <Code key="t">{a.provider_transaction_id}</Code>,
                    ],
                  ]}
                />
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

type Fact = [name: string, value: React.ReactNode];

function Facts({ facts }: { facts: (Fact | "" | false | undefined)[] }) {
  return (
    <dl className="grid gap-x-6 gap-y-1 sm:grid-cols-[auto_1fr]">
      {facts
        .filter((fact) => !!fact)
        .map(([name, value]) => (
          <div key={name} className="contents">
            <dt className="text-ink-soft max-sm:mt-2">{name}</dt>
            <dd className="min-w-0 tabular-nums">{value}</dd>
          </div>
        ))}
    </dl>
  );
}

function Code({ children }: { children: string }) {
  return <code className="font-mono text-sm wrap-anywhere">{children}</code>;
}
