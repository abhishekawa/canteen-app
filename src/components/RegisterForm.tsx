"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import FormField from "@/components/FormField";
import { validateRegister } from "@/lib/validations/auth";
import type {
  RegisterErrors,
  RegisterValues,
} from "@/lib/validations/auth";

const initialValues: RegisterValues = {
  fullName: "",
  email: "",
  phone: "",
  employeeId: "",
  password: "",
  confirmPassword: "",
};

export default function RegisterForm() {
  const [values, setValues] = useState<RegisterValues>(initialValues);
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [passedChecks, setPassedChecks] = useState(false);

  // Update one field, and clear that field's old error message.
  function setField(name: keyof RegisterValues, value: string) {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => {
      const next = { ...current };
      delete next[name];
      return next;
    });
    setPassedChecks(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const foundErrors = validateRegister(values);
    setErrors(foundErrors);
    setPassedChecks(Object.keys(foundErrors).length === 0);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <FormField
        id="fullName"
        label="Full name"
        autoComplete="name"
        placeholder="Your full name"
        value={values.fullName}
        onChange={(value) => setField("fullName", value)}
        error={errors.fullName}
      />

      <FormField
        id="email"
        label="Work email"
        type="email"
        autoComplete="email"
        placeholder="you@company.com"
        value={values.email}
        onChange={(value) => setField("email", value)}
        error={errors.email}
      />

      <FormField
        id="phone"
        label="Mobile number"
        type="tel"
        autoComplete="tel"
        placeholder="98765 43210"
        hint="10-digit Indian mobile number."
        value={values.phone}
        onChange={(value) => setField("phone", value)}
        error={errors.phone}
      />

      <FormField
        id="employeeId"
        label="Employee ID"
        optional
        autoComplete="off"
        hint="Helps the canteen identify your orders."
        value={values.employeeId}
        onChange={(value) => setField("employeeId", value)}
        error={errors.employeeId}
      />

      <FormField
        id="password"
        label="Password"
        type="password"
        autoComplete="new-password"
        hint="At least 8 characters, with a letter and a number."
        value={values.password}
        onChange={(value) => setField("password", value)}
        error={errors.password}
      />

      <FormField
        id="confirmPassword"
        label="Confirm password"
        type="password"
        autoComplete="new-password"
        value={values.confirmPassword}
        onChange={(value) => setField("confirmPassword", value)}
        error={errors.confirmPassword}
      />

      {passedChecks && (
        <div
          role="status"
          className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800"
        >
          Your details look valid. Account creation isn&apos;t connected yet.
          We add it in a later phase.
        </div>
      )}

      <button
        type="submit"
        className="w-full rounded-lg bg-orange-500 px-6 py-3 font-semibold text-white transition-colors hover:bg-orange-600"
      >
        Create account
      </button>
    </form>
  );
}