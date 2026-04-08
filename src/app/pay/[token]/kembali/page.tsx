import type { Metadata } from "next";

import { LoadCheckout } from "../load-checkout";

export const metadata: Metadata = {
  title: "Memeriksa pembayaran",
  description: "Status pembayaran pesanan Anda",
  robots: { index: false, follow: false },
};

/**
 * A wallet sends the customer back here. Anyone can open this address, so it
 * proves nothing: only the state from gateway-service says that it is paid.
 */
export default function ReturnPage({
  params,
}: PageProps<"/pay/[token]/kembali">) {
  return <LoadCheckout params={params} returned />;
}
