"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import FormField from "@/components/FormField";
import { validateLogin } from "@/lib/validations/auth";
import type { LoginErrors, LoginValues } from "@/lib/validations/auth";

export default function LoginForm() {
  const [values, setValues] = useState<LoginValues>({ email: "", password: "" });
  const [errors, setErrors] = useState<LoginErrors>({});
  const [passedChecks, setPassedChecks] = useState(false);

  // Update one field, and clear that field's old error message.
  function setField(name: keyof LoginValues, value: string) {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => {
      const next = { ...current };
      delete next[name];
      return next;
    });
    setPassedChecks(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); // stop the browser from reloading the page
    const foundErrors = validateLogin(values);
    setErrors(foundErrors);
    setPassedChecks(Object.keys(foundErrors).length === 0);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <FormField
        id="email"
        label="Email"
        type="email"
        autoComplete="email"
        placeholder="you@company.com"
        value={values.email}
        onChange={(value) => setField("email", value)}
        error={errors.email}
      />

      <FormField
        id="password"
        label="Password"
        type="password"
        autoComplete="current-password"
        value={values.password}
        onChange={(value) => setField("password", value)}
        error={errors.password}
      />

      {passedChecks && (
        <div
          role="status"
          className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800"
        >
          Your details look valid. Real login isn&apos;t connected yet. We add
          it in a later phase.
        </div>
      )}

      <button
        type="submit"
        className="w-full rounded-lg bg-orange-500 px-6 py-3 font-semibold text-white transition-colors hover:bg-orange-600"
      >
        Log in
      </button>
    </form>
  );
}