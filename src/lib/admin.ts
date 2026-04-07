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
};

/** Reads from /v1/admin as the admin of this request. */
export async function fetchAdmin<T>(path: string): Promise<T> {
  const token = (await cookies()).get(sessionCookie)?.value;
  if (!token) redirect("/login");
  const res = await callGateway(`/v1/admin${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (res.status === 401) redirect("/login");
  if (res.status === 404) notFound();
  if (!res.ok) throw new Error(`gateway-service answered ${res.status}`);
  return res.json();
}
