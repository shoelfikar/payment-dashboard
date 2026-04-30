"use client";

import { ArrowDown, ArrowUp, TriangleAlert } from "lucide-react";
import { unstable_rethrow } from "next/navigation";
import { useEffect, useId, useRef, useState, useTransition } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import type { MethodSettings, Route } from "@/lib/admin";
import { isUntested, methods, noRefunds, providers } from "@/lib/labels";

import { updateMethod } from "../actions";

/** What an admin must know about a provider before switching it on. */
function notes(method: string, r: Route) {
  const name = providers[r.provider];
  return [
    !r.has_credentials &&
      (r.payments
        ? `${name} dilewati, karena kredensialnya untuk metode ini belum ada.`
        : `${name} belum bisa dinyalakan, karena kredensialnya untuk metode ini belum ada.`),
    isUntested({ method, provider: r.provider }) &&
      `Belum ada pembayaran yang sampai lunas di sandbox ${name}. Pastikan metode ini sudah aktif di akunnya.`,
    !r.supports_refunds
      ? noRefunds(method)
      : !r.supports_partial_refunds &&
        "Refund sebagian belum dipastikan untuk metode ini, jadi hanya jumlah penuh.",
  ].filter((note) => typeof note === "string");
}

export function MethodCard({ settings }: { settings: MethodSettings }) {
  const { method } = settings;
  const name = methods[method] ?? method;
  const id = useId();
  const [routes, setRoutes] = useState(settings.providers);
  const [shown, setShown] = useState(settings);
  if (settings !== shown) {
    // The page was loaded again, maybe after a change by another admin.
    setShown(settings);
    setRoutes(settings.providers);
  }
  const [message, setMessage] = useState<{ done?: string; error?: string }>({});
  const [pending, startTransition] = useTransition();
  // The button that was pressed. Moving its row takes the focus away from it.
  const moved = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    moved.current?.focus();
    moved.current = null;
  }, [routes]);

  const active = routes.find((r) => r.payments && r.has_credentials);

  function save(next: Route[]) {
    if (pending) return;
    const before = routes;
    setRoutes(next);
    setMessage({});
    startTransition(async () => {
      try {
        const { saved, error } = await updateMethod(method, next);
        setRoutes(saved?.providers ?? before);
        setMessage(error ? { error } : { done: "Tersimpan." });
      } catch (err) {
        unstable_rethrow(err); // the session is over, and the login opens
        setRoutes(before);
        setMessage({
          error:
            "Server tidak menjawab. Muat ulang halaman untuk memeriksa apakah perubahannya tersimpan.",
        });
      }
    });
  }

  function move(from: number, to: number, button: HTMLButtonElement) {
    if (pending || to < 0 || to >= routes.length) return;
    moved.current = button;
    const next = [...routes];
    next.splice(to, 0, ...next.splice(from, 1));
    save(next);
  }

  const change = (provider: string, value: Partial<Route>) =>
    save(routes.map((r) => (r.provider === provider ? { ...r, ...value } : r)));

  return (
    <section
      aria-labelledby={id}
      aria-busy={pending}
      className="rounded-xl bg-card ring-1 ring-border"
    >
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 border-b p-4 md:px-5">
        <h2 id={id} className="text-lg font-semibold">
          {name}
        </h2>
        <p role="status" className="text-muted-foreground">
          {pending ? "Menyimpan" : message.done}
        </p>
        {message.error && (
          <p role="alert" className="w-full max-w-prose text-destructive">
            {message.error}
          </p>
        )}
        {!active && (
          <p className="flex w-full max-w-prose items-start gap-2 text-warning">
            <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
            Tidak ada provider yang bisa dipakai. Pembayaran baru dengan {name}{" "}
            ditolak.
          </p>
        )}
      </div>
      <ol className="divide-y">
        {routes.map((r, i) => {
          const provider = providers[r.provider] ?? r.provider;
          const about = notes(method, r);
          const note = `${id}-${r.provider}`;
          return (
            <li key={r.provider} className="flex flex-col gap-2 p-4 md:px-5 md:py-3">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 md:gap-x-6">
                <div className="flex min-w-40 flex-1 flex-wrap items-center gap-x-3 gap-y-1">
                  <span aria-hidden className="w-4 text-muted-foreground tabular-nums">
                    {i + 1}
                  </span>
                  <h3 className="text-base font-medium">{provider}</h3>
                  {r === active && <Badge>Dipakai</Badge>}
                  {isUntested({ method, provider: r.provider }) && (
                    <Badge variant="outline">Belum diuji</Badge>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    className="w-11 px-0 aria-disabled:opacity-50 md:w-9"
                    aria-label={`Naikkan ${provider} untuk ${name}`}
                    aria-disabled={i === 0}
                    onClick={(e) => move(i, i - 1, e.currentTarget)}
                  >
                    <ArrowUp aria-hidden />
                  </Button>
                  <Button
                    variant="outline"
                    className="w-11 px-0 aria-disabled:opacity-50 md:w-9"
                    aria-label={`Turunkan ${provider} untuk ${name}`}
                    aria-disabled={i === routes.length - 1}
                    onClick={(e) => move(i, i + 1, e.currentTarget)}
                  >
                    <ArrowDown aria-hidden />
                  </Button>
                </div>
                <Toggle
                  label="Pembayaran"
                  name={`Pembayaran ${name} lewat ${provider}`}
                  note={about.length > 0 ? note : undefined}
                  checked={r.payments}
                  disabled={!r.has_credentials && !r.payments}
                  onChange={(payments) => change(r.provider, { payments })}
                />
                <Toggle
                  label="Refund"
                  name={`Refund ${name} lewat ${provider}`}
                  note={about.length > 0 ? note : undefined}
                  checked={r.refunds}
                  disabled={
                    !r.refunds && !(r.has_credentials && r.supports_refunds)
                  }
                  onChange={(refunds) => change(r.provider, { refunds })}
                />
              </div>
              {about.length > 0 && (
                <p id={note} className="max-w-prose text-muted-foreground lg:pl-7">
                  {about.join(" ")}
                </p>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Toggle({
  label,
  name,
  note,
  checked,
  disabled,
  onChange,
}: {
  label: string;
  name: string;
  note?: string;
  checked: boolean;
  disabled: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex min-h-11 items-center gap-2 has-data-disabled:text-muted-foreground md:min-h-9">
      <Switch
        aria-label={name}
        aria-describedby={note}
        checked={checked}
        disabled={disabled}
        onCheckedChange={onChange}
      />
      {label}
    </label>
  );
}
