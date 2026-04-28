import "server-only";

import { callGateway } from "./gateway";

// What gateway-service answers on GET /v1/checkout/{token}.
export type Checkout = {
  state: "paid" | "ready" | "preparing" | "unavailable" | "expired";
  order_reference: string;
  amount_idr: number;
  /**
   * For ready, when the code or link ends. For OVO, when the request on the
   * phone ends, also for preparing.
   */
  expires_at: string;
  /** Set for ready and preparing. */
  method?: "qris" | "va" | "ovo" | "dana" | "shopeepay";
  qr_string?: string;
  virtual_account?: { bank: string; number: string };
  /** A page of the wallet, or an address that opens its app. */
  redirect_url?: string;
  /** Until then, OVO blocks every other method. */
  locked_until?: string;
  /** Comes with locked_until. */
  server_time?: string;
};

export function fetchCheckout(token: string): Promise<Response> {
  return callGateway(`/v1/checkout/${encodeURIComponent(token)}`);
}
