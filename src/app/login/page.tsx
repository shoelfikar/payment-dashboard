import type { Metadata } from "next";

import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Masuk" };

export default function LoginPage() {
  return (
    <main className="flex flex-1 flex-col bg-carbon px-5 py-10 sm:justify-center">
      <div className="mx-auto flex w-full max-w-sm flex-col gap-8 bg-background p-6 sm:p-8">
        <h1 className="text-2xl font-bold [font-stretch:112%]">
          Masuk ke Payment Gateway
        </h1>
        <LoginForm />
      </div>
    </main>
  );
}
