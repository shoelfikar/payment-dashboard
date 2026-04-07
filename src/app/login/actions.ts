"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { sessionCookie } from "@/lib/admin";
import { callGateway } from "@/lib/gateway";

export type LoginState = { email: string; error: string };

export async function login(
  _previous: LoginState,
  form: FormData,
): Promise<LoginState> {
  const email = String(form.get("email") ?? "").trim();
  const res = await callGateway("/v1/admin/session", {
    method: "POST",
    body: JSON.stringify({ email, password: String(form.get("password") ?? "") }),
  });
  if (res.status === 401) {
    return { email, error: "Email atau password salah." };
  }
  if (!res.ok) {
    return { email, error: "Login belum bisa diproses. Coba lagi sebentar." };
  }
  const { token, expires_at } = await res.json();
  (await cookies()).set(sessionCookie, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    expires: new Date(expires_at),
  });
  redirect("/payments");
}

export async function logout() {
  const jar = await cookies();
  const token = jar.get(sessionCookie)?.value;
  if (token) {
    await callGateway("/v1/admin/session", {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
  }
  jar.delete(sessionCookie);
  redirect("/login");
}
