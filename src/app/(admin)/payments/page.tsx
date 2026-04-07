import { ChevronLeft, ChevronRight, ListFilter, ReceiptText } from "lucide-react";
import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";

import { Notice } from "@/components/notice";
import { Status } from "@/components/status";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { fetchAdmin, type Payment } from "@/lib/admin";
import { formatRupiah, formatTime } from "@/lib/format";
import { methods, paymentStatuses, providers } from "@/lib/labels";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Pembayaran" };

const filters = [
  { name: "status", label: "Status", options: paymentStatuses },
  { name: "method", label: "Metode", options: methods },
  { name: "provider", label: "Provider", options: providers },
];

export default function PaymentsPage({
  searchParams,
}: PageProps<"/payments">) {
  return (
    <>
      <h1 className="text-2xl font-bold [font-stretch:112%]">Pembayaran</h1>
      <Suspense fallback={<Loading />}>
        <Payments searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Payments({
  searchParams,
}: Pick<PageProps<"/payments">, "searchParams">) {
  const params = await searchParams;
  // Anything unknown in the address is left out, not sent on.
  const query = new URLSearchParams();
  for (const { name, options } of filters) {
    const value = params[name];
    if (typeof value === "string" && Object.hasOwn(options, value)) {
      query.set(name, value);
    }
  }
  const chosen = query.toString();
  const after = typeof params.after === "string" ? params.after : "";
  if (after) query.set("after", after);

  return (
    <>
      <Form
        action="/payments"
        className="grid grid-cols-2 items-end gap-3 rounded-xl bg-card p-4 ring-1 ring-border lg:flex"
      >
        {filters.map(({ name, label, options }) => (
          <label
            key={name}
            className="flex min-w-0 flex-col gap-1.5 text-sm font-medium lg:w-44"
          >
            {label}
            <NativeSelect
              // A field keeps what was chosen before, so another address needs
              // another field. Form itself does not support a key.
              key={query.get(name)}
              name={name}
              defaultValue={query.get(name) ?? ""}
              className="w-full font-normal"
            >
              <NativeSelectOption value="">Semua</NativeSelectOption>
              {Object.entries(options).map(([value, text]) => (
                <NativeSelectOption key={value} value={value}>
                  {text}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </label>
        ))}
        <Button type="submit">
          <ListFilter aria-hidden />
          Terapkan
        </Button>
      </Form>
      <Suspense key={query.toString()} fallback={<Loading />}>
        <List query={query.toString()} filtered={chosen !== ""} after={after} />
      </Suspense>
    </>
  );
}

async function List({
  query,
  filtered,
  after,
}: {
  query: string;
  filtered: boolean;
  after: string;
}) {
  const { payments, more } = await fetchAdmin<{
    payments: Payment[];
    more: boolean;
  }>(`/payments?${query}`);
  const pageAfter = (id: string) => {
    const next = new URLSearchParams(query);
    next.delete("after");
    if (id) next.set("after", id);
    return `/payments?${next}`;
  };

  if (payments.length === 0) {
    return (
      <Notice
        icon={ReceiptText}
        title={
          after
            ? "Tidak ada pembayaran yang lebih lama"
            : filtered
              ? "Tidak ada pembayaran yang cocok"
              : "Belum ada pembayaran"
        }
        text={
          !after &&
          !filtered && (
            <>
              Pembayaran muncul di sini setelah merchant membuatnya lewat{" "}
              <code className="font-mono">POST /v1/payments</code>.
            </>
          )
        }
      >
        {(after || filtered) && (
          <Link
            href="/payments"
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            Tampilkan semua pembayaran
          </Link>
        )}
      </Notice>
    );
  }
  return (
    <div className="overflow-hidden rounded-xl bg-card ring-1 ring-border">
      <Table>
        <TableHeader className="bg-muted/60">
          <TableRow className="hover:bg-transparent">
            <TableHead className="pl-4">Pesanan</TableHead>
            <TableHead className="max-xl:hidden">Dibuat (WIB)</TableHead>
            <TableHead className="max-xl:hidden">Percobaan</TableHead>
            <TableHead className="text-right max-xl:pr-4">Jumlah</TableHead>
            <TableHead className="pr-4 pl-6 max-xl:hidden">Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {payments.map((p) => (
            <TableRow key={p.id} className="relative">
              <TableCell className="py-2.5 pl-4 whitespace-normal max-xl:align-top">
                {/* The link covers the whole row. */}
                <Link
                  href={`/payments/${p.id}`}
                  className="font-semibold wrap-anywhere after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ring"
                >
                  {p.order_reference}
                </Link>
                <span className="mt-1 block text-muted-foreground xl:hidden">
                  {formatTime(p.created_at)}
                </span>
              </TableCell>
              <TableCell className="tabular-nums max-xl:hidden">
                {formatTime(p.created_at)}
              </TableCell>
              <TableCell className="max-xl:hidden">{attemptsOf(p)}</TableCell>
              <TableCell className="py-2.5 text-right font-medium tabular-nums max-xl:pr-4 max-xl:align-top">
                {formatRupiah(p.amount_idr)}
                <span className="mt-1 block xl:hidden">
                  <Status value={p.status} label={paymentStatuses[p.status]} />
                </span>
              </TableCell>
              <TableCell className="pr-4 pl-6 max-xl:hidden">
                <Status value={p.status} label={paymentStatuses[p.status]} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {(after || more) && (
        <nav
          aria-label="Halaman"
          className="flex justify-end gap-2 border-t p-3"
        >
          {after && (
            <Link
              href={pageAfter("")}
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              <ChevronLeft aria-hidden />
              Terbaru
            </Link>
          )}
          {more && (
            <Link
              href={pageAfter(payments[payments.length - 1].id)}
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

/** For example "QRIS lewat Xendit, Midtrans (2 kali)". */
function attemptsOf(p: Payment) {
  const method = [...new Set(p.attempts.map((a) => methods[a.method]))];
  const provider = [...new Set(p.attempts.map((a) => providers[a.provider]))];
  const times = p.attempts.length > 1 ? ` (${p.attempts.length} kali)` : "";
  return `${method.join(", ")} lewat ${provider.join(", ")}${times}`;
}

function Loading() {
  return (
    <div
      role="status"
      className="overflow-hidden rounded-xl bg-card ring-1 ring-border"
    >
      <span className="sr-only">Memuat pembayaran</span>
      <div className="h-10 bg-muted/60" />
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="flex justify-between border-t px-4 py-3">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-5 w-24" />
        </div>
      ))}
    </div>
  );
}
