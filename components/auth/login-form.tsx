"use client";

import type { FormEvent } from "react";
import { createElement } from "react";
import { useState } from "react";
import { signIn } from "next-auth/react";

type SignInResultLike = {
  error?: string | null;
  url?: string | null;
};

export function resolvePostLoginDestination(result: SignInResultLike): string {
  if (result.error) {
    return "/login";
  }

  return "/dashboard";
}

export function LoginForm() {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");

    const result = await signIn("credentials", {
      redirect: false,
      callbackUrl: "/dashboard",
      email,
      password,
    });

    setPending(false);

    if (result?.error) {
      setError("Invalid email or password");
      return;
    }

    window.location.assign(resolvePostLoginDestination(result ?? {}));
  }

  return createElement(
    "form",
    { className: "login-form", onSubmit: handleSubmit },
      createElement("label", { htmlFor: "email" }, "邮箱"),
    createElement("input", {
      id: "email",
      name: "email",
      type: "email",
      autoComplete: "email",
      required: true,
    }),
      createElement("label", { htmlFor: "password" }, "密码"),
    createElement("input", {
      id: "password",
      name: "password",
      type: "password",
      autoComplete: "current-password",
      required: true,
    }),
    error ? createElement("p", { className: "form-error" }, error) : null,
    createElement(
      "button",
      { type: "submit", disabled: pending },
      pending ? "登录中..." : "登录",
    ),
  );
}
