import { cookies } from "next/headers";
import type { NextRequest } from "next/server";

import { sessionCookie } from "@/lib/admin";
import { isInContract } from "@/lib/contract";
import { callGateway } from "@/lib/gateway";

const base = "/docs/try";

// The session cookie must not be in here: a request only gets the rights of
// the key or token that was typed into the page.
const sent = ["authorization", "content-type", "idempotency-key"];
const returned = ["content-type", "idempotent-replayed", "retry-after"];

function pick(headers: Headers, names: string[]) {
  return names.flatMap((name): [string, string][] => {
    const value = headers.get(name);
    return value === null ? [] : [[name, value]];
  });
}

function refuse(status: number, code: string, message: string) {
  return Response.json({ error: { code, message } }, { status });
}

/** Passes a request of the documentation page on to gateway-service. */
async function forward(request: NextRequest) {
  const session = (await cookies()).get(sessionCookie)?.value;
  const contract =
    session &&
    (await callGateway("/v1/admin/openapi.yaml", {
      headers: { Authorization: `Bearer ${session}` },
    }));
  if (!contract || contract.status === 401) {
    return refuse(
      401,
      "dashboard_session_over",
      "Sesi dashboard Anda sudah berakhir. Masuk lagi, lalu ulangi permintaan ini.",
    );
  }
  if (!contract.ok) {
    return refuse(503, "unavailable", "gateway-service tidak menjawab.");
  }

  const { pathname, search } = request.nextUrl;
  const path = pathname.slice(base.length);
  if (!isInContract(await contract.text(), request.method, path)) {
    return refuse(404, "not_in_contract", "Endpoint ini tidak ada di kontrak.");
  }
  const res = await callGateway(path + search, {
    method: request.method,
    headers: pick(request.headers, sent),
    body: request.method === "POST" ? await request.arrayBuffer() : undefined,
    // Longer than gateway-service waits for a provider.
    signal: AbortSignal.timeout(40_000),
  });
  return new Response(res.body, {
    status: res.status,
    headers: [
      ...pick(res.headers, returned),
      ["cache-control", "no-store"],
    ],
  });
}

export { forward as DELETE, forward as GET, forward as POST };
