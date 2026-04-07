import { ChevronLeft, ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Status } from "@/components/status";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchAdmin, type Attempt, type Payment } from "@/lib/admin";
import { formatExact, formatRupiah } from "@/lib/format";
import {
  attemptStatuses,
  explainAttempt,
  methods,
  paymentStatuses,
  providers,
} from "@/lib/labels";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Detail pembayaran" };

export default function PaymentPage({ params }: PageProps<"/payments/[id]">) {
  return (
    <>
      <Link
        href="/payments"
        className={cn(
          buttonVariants({ variant: "ghost" }),
          "-ml-3 self-start text-muted-foreground",
        )}
      >
        <ChevronLeft aria-hidden />
        Semua pembayaran
      </Link>
      <Suspense fallback={<Loading />}>
        <Detail params={params} />
      </Suspense>
    </>
  );
}

async function Detail({ params }: Pick<PageProps<"/payments/[id]">, "params">) {
  const { id } = await params;
  const p = await fetchAdmin<Payment>(`/payments/${encodeURIComponent(id)}`);
  return (
    <>
      <Card className="[--card-spacing:--spacing(5)]">
        <CardHeader className="max-sm:grid-cols-1!">
          <h1 className="font-medium wrap-anywhere text-muted-foreground">
            Pesanan {p.order_reference}
          </h1>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <p className="text-3xl font-bold tabular-nums [font-stretch:112%]">
              {formatRupiah(p.amount_idr)}
            </p>
            <Status value={p.status} label={paymentStatuses[p.status]} />
          </div>
          <CardAction className="max-sm:col-start-1 max-sm:row-start-3 max-sm:mt-2 max-sm:justify-self-start">
            <a
              href={p.checkout_url}
              target="_blank"
              rel="noreferrer"
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              Buka halaman bayar
              <ExternalLink aria-hidden />
            </a>
          </CardAction>
        </CardHeader>
        <CardContent className="border-t pt-4">
          <Facts
            facts={[
              ["Dibuat", formatExact(p.created_at)],
              ["Batas bayar", formatExact(p.expires_at)],
              ["ID pembayaran", <Code key="id">{p.id}</Code>],
            ]}
          />
        </CardContent>
      </Card>
      <Card className="[--card-spacing:--spacing(5)]">
        <CardHeader>
          <CardTitle>
            <h2 className="text-lg font-semibold">Riwayat percobaan</h2>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ol>
            {p.attempts.map((a, i) => (
              <li
                key={a.id}
                className="relative flex gap-4 pb-8 last:pb-0 not-last:before:absolute not-last:before:top-9 not-last:before:bottom-1 not-last:before:left-4 not-last:before:w-px not-last:before:bg-border"
              >
                <span
                  aria-hidden
                  className="grid size-8 shrink-0 place-items-center rounded-full bg-primary font-semibold text-primary-foreground tabular-nums"
                >
                  {i + 1}
                </span>
                <div className="min-w-0 pt-1">
                  <AttemptDetail a={a} payment={p.status} />
                </div>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>
    </>
  );
}

function AttemptDetail({
  a,
  payment,
}: {
  a: Attempt;
  payment: Payment["status"];
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h3 className="text-base font-semibold">
          {methods[a.method]} lewat {providers[a.provider]}
        </h3>
        <Status value={a.status} label={attemptStatuses[a.status]} />
      </div>
      <p className="max-w-prose text-base">{explainAttempt(a, payment)}</p>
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
  );
}

type Fact = [name: string, value: React.ReactNode];

function Facts({ facts }: { facts: (Fact | "" | false | undefined)[] }) {
  return (
    <dl className="flex flex-wrap gap-x-10 gap-y-3">
      {facts
        .filter((fact) => !!fact)
        .map(([name, value]) => (
          <div key={name} className="min-w-0">
            <dt className="text-muted-foreground">{name}</dt>
            <dd className="mt-0.5 tabular-nums">{value}</dd>
          </div>
        ))}
    </dl>
  );
}

function Code({ children }: { children: string }) {
  return <code className="font-mono wrap-anywhere">{children}</code>;
}

function Loading() {
  return (
    <div role="status" className="flex flex-col gap-5">
      <h1 className="sr-only">Memuat pembayaran</h1>
      <Card className="[--card-spacing:--spacing(5)]">
        <CardContent className="flex flex-col gap-3">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-9 w-56" />
          <Skeleton className="mt-6 h-10 w-full max-w-xl" />
        </CardContent>
      </Card>
      <Card className="[--card-spacing:--spacing(5)]">
        <CardContent className="flex flex-col gap-3">
          <Skeleton className="h-6 w-44" />
          <Skeleton className="h-28 w-full" />
        </CardContent>
      </Card>
    </div>
  );
}
