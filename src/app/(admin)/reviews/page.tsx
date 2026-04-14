import { ChevronLeft, ChevronRight, ClipboardCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Code, Facts } from "@/components/facts";
import { Notice } from "@/components/notice";
import { Status } from "@/components/status";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchAdmin, type Review } from "@/lib/admin";
import { formatExact, formatRupiah } from "@/lib/format";
import { methods, providers, reviewReasons } from "@/lib/labels";
import { cn } from "@/lib/utils";

import { CloseReviewButton, RefundButton } from "../action-dialog";

export const metadata: Metadata = { title: "Tinjauan" };

const tabs = [
  { status: "open", name: "Perlu ditinjau", href: "/reviews" },
  { status: "done", name: "Selesai", href: "/reviews?status=done" },
];

export default function ReviewsPage({ searchParams }: PageProps<"/reviews">) {
  return (
    <>
      <div>
        <h1 tabIndex={-1} className="text-2xl font-bold [font-stretch:112%]">
          Tinjauan
        </h1>
        <p className="mt-1 max-w-prose text-base text-muted-foreground">
          Uang dari pelanggan yang tidak melunasi pesanan. Sistem tidak pernah
          mengembalikannya sendiri.
        </p>
      </div>
      <Suspense fallback={<Loading />}>
        <Reviews searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Reviews({
  searchParams,
}: Pick<PageProps<"/reviews">, "searchParams">) {
  const params = await searchParams;
  const status = params.status === "done" ? "done" : "open";
  const after = typeof params.after === "string" ? params.after : "";
  const query = new URLSearchParams({ status });
  if (after) query.set("after", after);
  return (
    <>
      <nav aria-label="Status tinjauan" className="flex gap-2">
        {tabs.map((tab) => (
          <Link
            key={tab.status}
            href={tab.href}
            aria-current={tab.status === status ? "page" : undefined}
            className={cn(
              buttonVariants({
                variant: tab.status === status ? "default" : "outline",
              }),
            )}
          >
            {tab.name}
          </Link>
        ))}
      </nav>
      <Suspense key={query.toString()} fallback={<Loading />}>
        <List query={query} done={status === "done"} after={after} />
      </Suspense>
    </>
  );
}

async function List({
  query,
  done,
  after,
}: {
  query: URLSearchParams;
  done: boolean;
  after: string;
}) {
  const { reviews, more } = await fetchAdmin<{
    reviews: Review[];
    more: boolean;
  }>(`/reviews?${query}`);
  const first = tabs[done ? 1 : 0].href;

  if (reviews.length === 0) {
    return (
      <Notice
        icon={ClipboardCheck}
        title={
          after
            ? "Tidak ada tinjauan yang lebih lama"
            : done
              ? "Belum ada tinjauan yang selesai"
              : "Tidak ada yang perlu ditinjau"
        }
        text={
          !after &&
          !done &&
          "Pesanan yang dibayar dua kali atau dengan jumlah yang salah muncul di sini."
        }
      >
        {after && (
          <Link
            href={first}
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            Tampilkan yang terbaru
          </Link>
        )}
      </Notice>
    );
  }
  return (
    <div className="rounded-xl bg-card ring-1 ring-border">
      <ul className="divide-y">
        {reviews.map((v) => (
          <li key={v.id} className="p-4 md:p-5">
            <Item v={v} />
          </li>
        ))}
      </ul>
      {(after || more) && (
        <nav
          aria-label="Halaman"
          className="flex justify-end gap-2 border-t p-3"
        >
          {after && (
            <Link
              href={first}
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              <ChevronLeft aria-hidden />
              Terbaru
            </Link>
          )}
          {more && (
            <Link
              href={`/reviews?${new URLSearchParams({ status: done ? "done" : "open", after: reviews[reviews.length - 1].id })}`}
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              Lebih lama
              <ChevronRight aria-hidden />
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}

function Item({ v }: { v: Review }) {
  const provider = providers[v.provider];
  return (
    <article className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 className="text-base font-semibold wrap-anywhere">
          <Link
            href={`/payments/${v.payment_id}`}
            className="underline underline-offset-4 hover:decoration-2"
          >
            {v.order_reference}
          </Link>
        </h2>
        <p className="text-lg font-bold tabular-nums">
          {formatRupiah(v.amount_idr)}
        </p>
      </div>
      <p className="max-w-prose text-base">{reviewReasons[v.reason]}</p>
      <Facts
        facts={[
          ["Metode", `${methods[v.method]} lewat ${provider}`],
          ["Dibayar", formatExact(v.paid_at)],
          [
            `ID di ${provider}`,
            <Code key="t">{v.provider_transaction_id}</Code>,
          ],
          v.done_at && ["Selesai", formatExact(v.done_at)],
          v.admin_id && [
            "Ditangani admin",
            <Code key="a">{v.admin_id}</Code>,
          ],
        ]}
      />
      {v.done_at ? (
        <p className="max-w-prose wrap-anywhere whitespace-pre-line">
          {v.note
            ? `Catatan: ${v.note}`
            : "Semua uangnya sudah kembali ke pelanggan lewat refund."}
        </p>
      ) : (
        <Actions v={v} provider={provider} />
      )}
    </article>
  );
}

function Actions({ v, provider }: { v: Review; provider: string }) {
  if (v.refund_in_progress) {
    return (
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <Status value="pending" label="Refund berjalan" />
        <p>Tindakan lain tersedia setelah hasilnya diketahui.</p>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-3">
      {v.refundable_idr < v.amount_idr && (
        <p className="max-w-prose text-muted-foreground">
          {v.refundable_idr === 0
            ? "Refund dari sini tidak tersedia untuk uang ini. Kembalikan uangnya di luar sistem, lalu tandai selesai."
            : `Sebagian sudah kembali. Sisanya ${formatRupiah(v.refundable_idr)}.`}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {v.refundable_idr > 0 && (
          <RefundButton
            payment={v.payment_id}
            attempt={v.attempt_id}
            left={v.refundable_idr}
            provider={provider}
          />
        )}
        <CloseReviewButton review={v.id} />
      </div>
    </div>
  );
}

function Loading() {
  return (
    <div role="status" className="rounded-xl bg-card ring-1 ring-border">
      <span className="sr-only">Memuat tinjauan</span>
      <div className="divide-y">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="flex flex-col gap-3 p-4 md:p-5">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-5 w-full max-w-md" />
            <Skeleton className="h-10 w-full max-w-xl" />
            <Skeleton className="h-9 w-40" />
          </div>
        ))}
      </div>
    </div>
  );
}
