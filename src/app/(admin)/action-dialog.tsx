"use client";

import { unstable_rethrow, useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatRupiah } from "@/lib/format";

import {
  closeReview,
  createRefund,
  decideRefund,
  type ActionResult,
} from "./actions";

/** A button that opens a form. The form cannot be closed while it is sent. */
function ActionDialog({
  label,
  title,
  text,
  submit,
  action,
  children,
}: {
  label: React.ReactNode;
  title: string;
  text: React.ReactNode;
  submit: string;
  action: (form: FormData) => Promise<ActionResult>;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [key, setKey] = useState("");
  const [result, setResult] = useState<ActionResult>({});
  const [pending, start] = useTransition();

  function change(next: boolean) {
    if (pending) return;
    if (next) {
      // One key for all that this form sends, so a double click or another try
      // makes one refund.
      setKey(crypto.randomUUID());
      setResult({});
    } else if (result.done) {
      router.refresh();
    }
    setOpen(next);
  }

  function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    start(async () => {
      try {
        setResult(await action(form));
      } catch (err) {
        unstable_rethrow(err); // to the login
        setResult({
          error: "Server tidak menjawab, jadi hasilnya belum diketahui. Kirim lagi dari formulir ini.",
        });
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={change}>
      <DialogTrigger render={<Button variant="outline" />}>{label}</DialogTrigger>
      <DialogContent
        showCloseButton={false}
        // The button that opened it may be gone once the page is up to date.
        finalFocus={() => (result.done ? document.querySelector("h1") : true)}
      >
        <DialogTitle className="text-lg font-semibold">{title}</DialogTitle>
        {result.done ? (
          <>
            <p role="status" className="text-base">
              {result.done}
            </p>
            <Button autoFocus className="justify-self-end" onClick={() => change(false)}>
              Tutup
            </Button>
          </>
        ) : (
          <>
            <DialogDescription>{text}</DialogDescription>
            <form onSubmit={send} className="flex flex-col gap-4">
              <input type="hidden" name="key" value={key} />
              {children}
              <p id="action-error" role="alert" className="font-medium text-destructive empty:hidden">
                {!pending && result.error}
              </p>
              <div className="flex flex-wrap justify-end gap-2">
                <Button variant="outline" disabled={pending} onClick={() => change(false)}>
                  Batal
                </Button>
                <Button type="submit" disabled={pending}>
                  {pending ? "Mengirim" : submit}
                </Button>
              </div>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function NoteField({ help }: { help: string }) {
  return (
    <Field>
      <FieldLabel htmlFor="note">Catatan</FieldLabel>
      <Textarea id="note" name="note" required maxLength={1000} aria-describedby="note-help action-error" />
      <FieldDescription id="note-help">{help}</FieldDescription>
    </Field>
  );
}

export function RefundButton({
  payment,
  attempt,
  left,
  provider,
}: {
  payment: string;
  attempt: string;
  left: number;
  provider: string;
}) {
  return (
    <ActionDialog
      label="Refund"
      title="Refund ke pelanggan"
      text={`Uangnya dikembalikan lewat ${provider}. Refund yang sudah dikirim tidak bisa dibatalkan.`}
      submit="Kirim refund"
      action={createRefund}
    >
      <input type="hidden" name="payment" value={payment} />
      <input type="hidden" name="attempt" value={attempt} />
      <Field>
        <FieldLabel htmlFor="amount">Jumlah dalam rupiah</FieldLabel>
        <Input
          id="amount"
          name="amount"
          inputMode="numeric"
          autoComplete="off"
          required
          defaultValue={left.toLocaleString("id-ID")}
          aria-describedby="amount-help action-error"
          className="tabular-nums"
        />
        <FieldDescription id="amount-help">
          Paling banyak {formatRupiah(left)}. Kurangi untuk refund sebagian.
        </FieldDescription>
      </Field>
    </ActionDialog>
  );
}

export function CloseReviewButton({ review }: { review: string }) {
  return (
    <ActionDialog
      label="Tandai selesai"
      title="Tandai selesai"
      text="Pakai ini jika uangnya sudah ditangani di luar sistem, misalnya dengan transfer bank. Setelah itu, uang ini tidak bisa di-refund dari sini."
      submit="Tandai selesai"
      action={closeReview}
    >
      <input type="hidden" name="review" value={review} />
      <NoteField help="Tulis apa yang dilakukan dengan uangnya, beserta buktinya." />
    </ActionDialog>
  );
}

export function DecideRefundButton({
  payment,
  refund,
  provider,
}: {
  payment: string;
  refund: string;
  provider: string;
}) {
  return (
    <ActionDialog
      label="Putuskan hasil"
      title="Putuskan hasil refund"
      text={`Cari reference ID refund ini di dashboard ${provider} dulu. Keputusan ini tidak memindahkan uang dan tidak bisa diubah.`}
      submit="Simpan keputusan"
      action={decideRefund}
    >
      <input type="hidden" name="payment" value={payment} />
      <input type="hidden" name="refund" value={refund} />
      <fieldset className="flex flex-col" aria-describedby="action-error">
        <legend className="mb-1 font-medium">Hasil</legend>
        {[
          ["succeeded", "Uang sudah dikembalikan"],
          ["failed", "Uang tidak dikembalikan"],
        ].map(([value, name]) => (
          <label key={value} className="flex min-h-11 items-center gap-2.5 md:min-h-8">
            <input type="radio" name="status" value={value} required className="size-4 accent-primary" />
            {name}
          </label>
        ))}
      </fieldset>
      <NoteField help={`Tulis apa yang ditemukan di dashboard ${provider}.`} />
    </ActionDialog>
  );
}
