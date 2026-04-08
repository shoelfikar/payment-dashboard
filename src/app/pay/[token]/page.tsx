import type { Metadata } from "next";

import { LoadCheckout } from "./load-checkout";

export const metadata: Metadata = {
  title: "Bayar pesanan",
  description: "Selesaikan pembayaran pesanan Anda",
  robots: { index: false, follow: false },
};

export default function PayPage({ params }: PageProps<"/pay/[token]">) {
  return <LoadCheckout params={params} />;
}
