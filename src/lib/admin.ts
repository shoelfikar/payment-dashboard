import "server-only";

import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";

import { callGateway } from "./gateway";

export const sessionCookie = "session";

export type PaymentStatus = "open" | "paid" | "expired";

export type AttemptStatus =
  | "sending"
  | "unknown"
  | "pending"
  | "paid"
  | "failed"
  | "expired"
  | "not_created";

export type Attempt = {
  id: string;
  method: string;
  provider: string;
  status: AttemptStatus;
  not_created_reason?: "not_sent" | "rejected" | "not_found";
  created_at: string;
  expires_at: string;
  reference_id: string;
  provider_transaction_id?: string;
  unknown_at?: string;
  /** 0 if this money cannot go back from here. */
  refundable_idr: number;
};

export type RefundStatus =
  | "sending"
  | "unknown"
  | "pending"
  | "succeeded"
  | "failed"
  | "needs_review";

export type Refund = {
  id: string;
  attempt_id: string;
  amount_idr: number;
  status: RefundStatus;
  created_at: string;
  reference_id: string;
  /** Missing if the merchant asked for it. */
  admin_id?: string;
  decision?: { admin_id: string; note: string; decided_at: string };
};

/** Money that did not settle its payment. */
export type Review = {
  id: string;
  payment_id: string;
  order_reference: string;
  attempt_id: string;
  method: string;
  provider: string;
  provider_transaction_id: string;
  amount_idr: number;
  reason: "extra_payment" | "wrong_amount";
  paid_at: string;
  done_at?: string;
  /** Both are missing if refunds ended it. */
  admin_id?: string;
  note?: string;
  refundable_idr: number;
  refund_in_progress: boolean;
};

export type Payment = {
  id: string;
  order_reference: string;
  amount_idr: number;
  status: PaymentStatus;
  checkout_url: string;
  created_at: string;
  expires_at: string;
  attempts: Attempt[];
  refunds: Refund[];
};

/** A provider that can take a method. */
export type Route = {
  provider: string;
  /** New payments and new refunds may go there. */
  payments: boolean;
  refunds: boolean;
  /** Without them, nothing can be switched on. */
  has_credentials: boolean;
  supports_refunds: boolean;
  supports_partial_refunds: boolean;
};

/** The providers stand in the order in which new payments try them. */
export type MethodSettings = { method: string; providers: Route[] };

/** What an admin can change about a provider. */
export type Switches = Pick<Route, "provider" | "payments" | "refunds">;

export type AuditLog = {
  id: string;
  created_at: string;
  /** Both are missing for a change that was made on the server. */
  admin_id?: string;
  admin_email?: string;
} & (
  | {
      type: "method_settings";
      method: string;
      old: Switches[];
      new: Switches[];
    }
  | {
      type: "credentials";
      provider: string;
      credentials: { name: string; action: string }[];
    }
);

/** Calls /v1/admin as the admin of this request. */
async function callAdmin(path: string, init?: RequestInit) {
  const token = (await cookies()).get(sessionCookie)?.value;
  if (!token) redirect("/login");
  const res = await callGateway(`/v1/admin${path}`, {
    ...init,
    headers: { ...init?.headers, Authorization: `Bearer ${token}` },
  });
  if (res.status === 401) redirect("/login");
  return res;
}

export function postAdmin(
  path: string,
  body: object,
  headers?: Record<string, string>,
) {
  return callAdmin(path, {
    method: "POST",
    body: JSON.stringify(body),
    headers,
    // Longer than gateway-service waits for a refund.
    signal: AbortSignal.timeout(40_000),
  });
}

async function getAdmin(path: string) {
  const res = await callAdmin(path);
  if (res.status === 404) notFound();
  if (!res.ok) throw new Error(`gateway-service answered ${res.status}`);
  return res;
}

export async function fetchAdmin<T>(path: string): Promise<T> {
  return (await getAdmin(path)).json();
}

/** The OpenAPI document of gateway-service, as YAML. */
export async function fetchContract() {
  return (await getAdmin("/openapi.yaml")).text();
}
