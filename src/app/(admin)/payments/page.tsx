import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";

import { Status } from "@/components/status";
import { Button, buttonVariants } from "@/components/ui/button";
import { fetchAdmin, type Payment } from "@/lib/admin";
import { formatRupiah, formatTime } from "@/lib/format";
import { methods, paymentStatuses, providers } from "@/lib/labels";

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
      <h1 className="text-3xl font-bold [font-stretch:112%]">Pembayaran</h1>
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
        className="grid grid-cols-2 items-end gap-3 sm:flex"
      >
        {filters.map(({ name, label, options }) => (
          <label
            key={name}
            className="flex min-w-0 flex-col gap-1 text-sm font-medium"
          >
            {label}
            <select
              // A field keeps what was chosen before, so another address needs
              // another field. Form itself does not support a key.
              key={query.get(name)}
              name={name}
              defaultValue={query.get(name) ?? ""}
              className="field h-9"
            >
              <option value="">Semua</option>
              {Object.entries(options).map(([value, text]) => (
                <option key={value} value={value}>
                  {text}
                </option>
              ))}
            </select>
          </label>
        ))}
        <Button type="submit" className="h-9">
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
      <div className="flex max-w-md flex-col items-start gap-2">
        <p className="text-xl font-semibold">
          {after
            ? "Tidak ada pembayaran yang lebih lama"
            : filtered
              ? "Tidak ada pembayaran yang cocok"
              : "Belum ada pembayaran"}
        </p>
        {after || filtered ? (
          <Link href="/payments" className="underline underline-offset-4">
            Tampilkan semua pembayaran
          </Link>
        ) : (
          <p>
            Pembayaran muncul di sini setelah merchant membuatnya lewat{" "}
            <code className="font-mono text-sm">POST /v1/payments</code>.
          </p>
        )}
      </div>
    );
  }
  return (
    <>
      <table className="w-full border-collapse text-left">
        <thead className="border-b-2 border-ink text-sm">
          <tr>
            <th className="py-2 pr-4 font-semibold">Pesanan</th>
            <th className="hidden py-2 pr-4 font-semibold md:table-cell">
              Dibuat (WIB)
            </th>
            <th className="hidden py-2 pr-4 font-semibold md:table-cell">
              Percobaan
            </th>
            <th className="py-2 text-right font-semibold md:pr-8">Jumlah</th>
            <th className="hidden py-2 font-semibold md:table-cell">Status</th>
          </tr>
        </thead>
        <tbody>
          {payments.map((p) => (
            <tr
              key={p.id}
              className="relative border-b border-carbon-deep hover:bg-carbon/50"
            >
              <td className="py-3 pr-4 align-top">
                {/* The link covers the whole row. */}
                <Link
                  href={`/payments/${p.id}`}
                  className="font-medium wrap-anywhere after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-ring"
                >
                  {p.order_reference}
                </Link>
                <span className="block text-sm text-ink-soft md:hidden">
                  {formatTime(p.created_at)}
                </span>
              </td>
              <td className="hidden py-3 pr-4 align-top whitespace-nowrap tabular-nums md:table-cell">
                {formatTime(p.created_at)}
              </td>
              <td className="hidden py-3 pr-4 align-top md:table-cell">
                {attemptsOf(p)}
              </td>
              <td className="py-3 text-right align-top whitespace-nowrap tabular-nums md:pr-8">
                {formatRupiah(p.amount_idr)}
                <span className="mt-1 block md:hidden">
                  <Status value={p.status} label={paymentStatuses[p.status]} />
                </span>
              </td>
              <td className="hidden py-3 align-top md:table-cell">
                <Status value={p.status} label={paymentStatuses[p.status]} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {(after || more) && (
        <nav aria-label="Halaman" className="flex gap-3">
          {after && (
            <Link
              href={pageAfter("")}
              className={buttonVariants({ variant: "outline", className: "h-9" })}
            >
              Terbaru
            </Link>
          )}
          {more && (
            <Link
              href={pageAfter(payments[payments.length - 1].id)}
              className={buttonVariants({ variant: "outline", className: "h-9" })}
            >
              Lebih lama
            </Link>
          )}
        </nav>
      )}
    </>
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
    <div role="status">
      <span className="sr-only">Memuat pembayaran</span>
      <div aria-hidden className="flex flex-col motion-safe:animate-pulse">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="border-b border-carbon-deep py-4">
            <div className="h-4 w-2/3 bg-carbon" />
          </div>
        ))}
      </div>
    </div>
  );
}
