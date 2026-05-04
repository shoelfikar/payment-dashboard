import { ChevronLeft, ExternalLink, FlaskConical } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Code, Facts } from "@/components/facts";
import { Status } from "@/components/status";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  fetchAdmin,
  type Attempt,
  type Payment,
  type Refund,
} from "@/lib/admin";
import { formatExact, formatRupiah } from "@/lib/format";
import {
  attemptStatuses,
  explainAttempt,
  explainRefund,
  isUntested,
  methods,
  paymentStatuses,
  providers,
  refundStatuses,
} from "@/lib/labels";
import { cn } from "@/lib/utils";

import { DecideRefundButton, RefundButton } from "../../action-dialog";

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
          <h1 tabIndex={-1} className="font-medium wrap-anywhere text-muted-foreground">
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
                  <AttemptDetail a={a} payment={p} />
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
  payment: Payment;
}) {
  const refunds = payment.refunds.filter((f) => f.attempt_id === a.id);
  const settled = refunds.every((f) =>
    ["succeeded", "failed"].includes(f.status),
  );
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h3 className="text-base font-semibold">
          {methods[a.method]} lewat {providers[a.provider]}
        </h3>
        <Status value={a.status} label={attemptStatuses[a.status]} />
        {isUntested(a) && (
          <Badge variant="outline" className="h-6 px-2.5">
            <FlaskConical aria-hidden />
            Belum diuji
          </Badge>
        )}
      </div>
      <p className="max-w-prose text-base">{explainAttempt(a, payment.status)}</p>
      {isUntested(a) && (
        <p className="max-w-prose text-muted-foreground">
          {methods[a.method]} lewat {providers[a.provider]} belum pernah diuji
          sampai lunas di sandbox.
        </p>
      )}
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
      {refunds.map((f) => (
        <RefundDetail key={f.id} f={f} a={a} payment={payment.id} />
      ))}
      {settled && a.refundable_idr > 0 && (
        <div>
          <RefundButton
            payment={payment.id}
            attempt={a.id}
            left={a.refundable_idr}
            provider={providers[a.provider]}
          />
        </div>
      )}
    </div>
  );
}

function RefundDetail({
  f,
  a,
  payment,
}: {
  f: Refund;
  a: Attempt;
  payment: string;
}) {
  return (
    <section className="flex flex-col gap-3 rounded-lg border p-4">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h4 className="font-semibold tabular-nums">
          Refund {formatRupiah(f.amount_idr)}
        </h4>
        <Status value={f.status} label={refundStatuses[f.status]} />
      </div>
      <p className="max-w-prose">{explainRefund(f)}</p>
      <Facts
        facts={[
          ["Dibuat", formatExact(f.created_at)],
          ["Reference ID", <Code key="r">{f.reference_id}</Code>],
          f.admin_id && ["Diminta admin", <Code key="m">{f.admin_id}</Code>],
          f.decision && ["Diputuskan", formatExact(f.decision.decided_at)],
          f.decision && [
            "Diputuskan admin",
            <Code key="a">{f.decision.admin_id}</Code>,
          ],
        ]}
      />
      {f.decision && (
        <p className="max-w-prose wrap-anywhere whitespace-pre-line">
          Catatan: {f.decision.note}
        </p>
      )}
      {f.status === "needs_review" && (
        <div>
          <DecideRefundButton
            payment={payment}
            refund={f.id}
            provider={providers[a.provider]}
          />
        </div>
      )}
    </section>
  );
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
