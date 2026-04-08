import { notFound } from "next/navigation";
import { Suspense } from "react";

import { fetchCheckout, type Checkout } from "@/lib/checkout";

import { LoadingSlip } from "./loading-slip";
import { PaymentSlip } from "./payment-slip";

type Props = { params: Promise<{ token: string }>; returned?: boolean };

export function LoadCheckout(props: Props) {
  return (
    <Suspense fallback={<LoadingSlip />}>
      <Load {...props} />
    </Suspense>
  );
}

async function Load({ params, returned }: Props) {
  const { token } = await params;
  const res = await fetchCheckout(token);
  if (res.status === 404) notFound();
  const initial = res.ok ? ((await res.json()) as Checkout) : null;
  return <PaymentSlip token={token} initial={initial} returned={returned} />;
}
