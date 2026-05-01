import { ChevronLeft, ChevronRight, ScrollText } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Fragment, Suspense } from "react";

import { Notice } from "@/components/notice";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { type AuditLog, fetchAdmin, type Switches } from "@/lib/admin";
import { formatExact } from "@/lib/format";
import { credentialActions, methods, providers } from "@/lib/labels";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Audit log" };

export default function AuditLogPage({
  searchParams,
}: PageProps<"/audit-log">) {
  return (
    <>
      <div>
        <h1 tabIndex={-1} className="text-2xl font-bold [font-stretch:112%]">
          Audit log
        </h1>
        <p className="mt-1 max-w-prose text-base text-muted-foreground">
          Perubahan pengaturan dan kredensial provider, mulai dari yang terbaru.
          Nilai kredensial tidak pernah dicatat.
        </p>
      </div>
      <Suspense fallback={<Loading />}>
        <Logs searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Logs({
  searchParams,
}: Pick<PageProps<"/audit-log">, "searchParams">) {
  const params = await searchParams;
  const after = typeof params.after === "string" ? params.after : "";
  return (
    <Suspense key={after} fallback={<Loading />}>
      <List after={after} />
    </Suspense>
  );
}

async function List({ after }: { after: string }) {
  const { audit_logs: logs, more } = await fetchAdmin<{
    audit_logs: AuditLog[];
    more: boolean;
  }>(`/audit-logs?${new URLSearchParams(after ? { after } : {})}`);

  if (logs.length === 0) {
    return (
      <Notice
        icon={ScrollText}
        title={
          after ? "Tidak ada perubahan yang lebih lama" : "Belum ada perubahan"
        }
        text={
          !after &&
          "Perubahan di halaman Provider dan penggantian kredensial muncul di sini."
        }
      >
        {after && (
          <Link
            href="/audit-log"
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
        {logs.map((log) => (
          <li key={log.id} className="p-4 md:p-5">
            <Item log={log} />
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
              href="/audit-log"
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              <ChevronLeft aria-hidden />
              Terbaru
            </Link>
          )}
          {more && (
            <Link
              href={`/audit-log?${new URLSearchParams({ after: logs[logs.length - 1].id })}`}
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

function Item({ log }: { log: AuditLog }) {
  const by = log.admin_email ?? log.admin_id;
  return (
    <article className="flex flex-col gap-3">
      <div>
        <h2 className="text-base font-semibold">
          {log.type === "credentials"
            ? `Kredensial ${providers[log.provider] ?? log.provider}`
            : `Pengaturan ${methods[log.method] ?? log.method}`}
        </h2>
        <p className="wrap-anywhere text-muted-foreground tabular-nums">
          {formatExact(log.created_at)}, {by ? `oleh ${by}` : "dari server"}
        </p>
      </div>
      {log.type === "credentials" ? (
        <Table
          name="Kredensial yang disimpan"
          head={["Nama", "Yang terjadi"]}
          rows={log.credentials.map((c) => [
            <code key="n" className="font-mono">
              {/* A narrow screen breaks the name only after an underscore. */}
              {c.name.split(/(?<=_)/).map((part, i) => (
                <Fragment key={i}>
                  {part}
                  <wbr />
                </Fragment>
              ))}
            </code>,
            credentialActions[c.action] ?? c.action,
          ])}
        />
      ) : (
        <Table
          name="Nilai yang berubah"
          head={["Yang berubah", "Sebelum", "Sesudah"]}
          rows={changes(log.old, log.new)}
        />
      )}
    </article>
  );
}

/** The rows for what is not the same before and after. */
function changes(old: Switches[], now: Switches[]) {
  const order = (all: Switches[]) =>
    all.map((s) => providers[s.provider] ?? s.provider).join(", ");
  const rows = [["Urutan", order(old), order(now)]];
  for (const s of now) {
    const before = old.find((o) => o.provider === s.provider);
    const name = providers[s.provider] ?? s.provider;
    rows.push(
      [`Pembayaran lewat ${name}`, onOff(before?.payments), onOff(s.payments)],
      [`Refund lewat ${name}`, onOff(before?.refunds), onOff(s.refunds)],
    );
  }
  return rows.filter(([, before, after]) => before !== after);
}

const onOff = (on?: boolean) => (on ? "Menyala" : "Mati");

function Table({
  name,
  head,
  rows,
}: {
  name: string;
  head: string[];
  rows: React.ReactNode[][];
}) {
  return (
    <table className="w-full max-w-3xl table-fixed text-left">
      <caption className="sr-only">{name}</caption>
      <thead>
        <tr className="border-b text-muted-foreground">
          {head.map((text) => (
            <th
              key={text}
              scope="col"
              className="py-2 pr-3 font-medium first:w-2/5"
            >
              {text}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y">
        {rows.map(([first, ...rest], i) => (
          <tr key={i} className="align-top">
            <th scope="row" className="py-2 pr-3 font-normal wrap-anywhere">
              {first}
            </th>
            {rest.map((cell, j) => (
              <td key={j} className="py-2 pr-3">
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Loading() {
  return (
    <div role="status" className="rounded-xl bg-card ring-1 ring-border">
      <span className="sr-only">Memuat audit log</span>
      <div className="divide-y">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="flex flex-col gap-3 p-4 md:p-5">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-5 w-full max-w-sm" />
            <Skeleton className="h-16 w-full max-w-3xl" />
          </div>
        ))}
      </div>
    </div>
  );
}
