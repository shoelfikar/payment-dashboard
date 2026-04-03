import "server-only";

// What gateway-service answers on GET /v1/checkout/{token}.
export type Checkout = {
  state: "paid" | "ready" | "preparing" | "unavailable" | "expired";
  order_reference: string;
  amount_idr: number;
  expires_at: string;
  qr_string?: string;
};

const gateway = process.env.GATEWAY_URL ?? "http://localhost:18080";

/** An unreachable gateway gives 503, so callers only look at the status. */
export async function fetchCheckout(token: string): Promise<Response> {
  try {
    return await fetch(
      `${gateway}/v1/checkout/${encodeURIComponent(token)}`,
      { cache: "no-store", signal: AbortSignal.timeout(5000) },
    );
  } catch (err) {
    // The message can hold the address, and with it the token.
    console.error("gateway-service gave no answer:", (err as Error).name);
    return new Response(null, { status: 503 });
  }
}
