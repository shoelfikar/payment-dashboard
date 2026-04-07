import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { fetchCheckout, type Checkout } from "@/lib/checkout";

import { LoadingSlip } from "./loading-slip";
import { PaymentSlip } from "./payment-slip";

export const metadata: Metadata = {
  title: "Bayar pesanan",
  description: "Selesaikan pembayaran pesanan Anda",
  robots: { index: false, follow: false },
};

export default function PayPage({ params }: PageProps<"/pay/[token]">) {
  return (
    <Suspense fallback={<LoadingSlip />}>
      <Load params={params} />
    </Suspense>
  );
}

async function Load({ params }: Pick<PageProps<"/pay/[token]">, "params">) {
  const { token } = await params;
  const res = await fetchCheckout(token);
  if (res.status === 404) notFound();
  const initial = res.ok ? ((await res.json()) as Checkout) : null;
  return <PaymentSlip token={token} initial={initial} />;
}
