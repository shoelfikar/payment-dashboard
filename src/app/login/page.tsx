import type { Metadata } from "next";

import { Brand } from "@/components/brand";

import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Masuk" };

export default function LoginPage() {
  return (
    <main className="grid flex-1 max-lg:grid-rows-[auto_1fr] lg:grid-cols-[2fr_3fr]">
      <div className="flex flex-col justify-between bg-primary px-5 py-4 text-primary-foreground lg:p-10">
        <Brand />
        <p className="max-w-xs text-3xl leading-tight font-semibold text-balance max-lg:hidden">
          Dashboard untuk mengelola Xendit, Midtrans, dan DOKU
        </p>
      </div>
      <div className="flex flex-col px-5 py-10 lg:items-center lg:justify-center">
        <div className="flex w-full max-w-sm flex-col gap-6 max-lg:mx-auto">
          <h1 className="text-2xl font-bold [font-stretch:112%]">
            Masuk ke Payment Gateway
          </h1>
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
