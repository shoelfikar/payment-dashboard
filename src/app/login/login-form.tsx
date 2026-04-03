"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";

import { login } from "./actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, {
    email: "",
    error: "",
  });
  return (
    <form action={action} className="flex flex-col gap-5">
      <label className="flex flex-col gap-1.5 font-medium">
        Email
        <input
          name="email"
          type="email"
          autoComplete="username"
          required
          defaultValue={state.email}
          className="field h-11"
        />
      </label>
      <label className="flex flex-col gap-1.5 font-medium">
        Password
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="field h-11"
        />
      </label>
      <div role="alert">
        {state.error && (
          <p className="font-medium text-destructive">{state.error}</p>
        )}
      </div>
      <Button type="submit" disabled={pending} className="h-11 text-base">
        {pending ? "Memeriksa" : "Masuk"}
      </Button>
    </form>
  );
}
