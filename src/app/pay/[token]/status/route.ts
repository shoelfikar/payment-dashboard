import { fetchCheckout } from "@/lib/checkout";

/** The browser polls this, because gateway-service is not reachable for it. */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/pay/[token]/status">,
) {
  const { token } = await params;
  const res = await fetchCheckout(token);
  return new Response(res.ok ? res.body : null, {
    status: res.status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}
