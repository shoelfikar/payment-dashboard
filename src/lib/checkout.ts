import "server-only";

import { callGateway } from "./gateway";

// What gateway-service answers on GET /v1/checkout/{token}.
export type Checkout = {
  state: "paid" | "ready" | "preparing" | "unavailable" | "expired";
  order_reference: string;
  amount_idr: number;
  expires_at: string;
  /** Set for ready and preparing. */
  method?: "qris" | "va";
  qr_string?: string;
  virtual_account?: { bank: string; number: string };
};

export function fetchCheckout(token: string): Promise<Response> {
  return callGateway(`/v1/checkout/${encodeURIComponent(token)}`);
}
