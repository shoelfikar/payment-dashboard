import "server-only";

import { unstable_rethrow } from "next/navigation";

const gateway = process.env.GATEWAY_URL ?? "http://localhost:18080";

/** An unreachable gateway gives 503, so callers only look at the status. */
export async function callGateway(
  path: string,
  init?: RequestInit,
): Promise<Response> {
  try {
    return await fetch(gateway + path, {
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
      ...init,
    });
  } catch (err) {
    // Next.js stops a prerender with an error of its own.
    unstable_rethrow(err);
    // The message can hold the address, and with it the token of a payment.
    console.error("gateway-service gave no answer:", (err as Error).name);
    return new Response(null, { status: 503 });
  }
}
