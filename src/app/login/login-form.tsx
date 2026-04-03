"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";

import { login } from "./actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, {
    email: "",
    error: "",
  });
  return (
    <form action={action}>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            required
            defaultValue={state.email}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="password">Password</FieldLabel>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            aria-describedby={state.error ? "login-error" : undefined}
          />
          <FieldError id="login-error" className="font-medium">
            {state.error}
          </FieldError>
        </Field>
        <Button type="submit" disabled={pending}>
          {pending ? "Memeriksa" : "Masuk"}
        </Button>
      </FieldGroup>
    </form>
  );
}
