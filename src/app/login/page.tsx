"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useMemo, useState } from "react";
import { isValidEmail, passwordError } from "@/lib/auth";
import { useApp } from "@/lib/app-context";
import { getStore } from "@/lib/storage";
import { FieldError } from "@/components/ui";
import { HealthDisclaimer } from "@/components/health-disclaimer";

function LoginForm() {
  const params = useSearchParams();
  const initialSignup = params.get("mode") === "signup";
  const [isSignup, setIsSignup] = useState(initialSignup);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { login, signup } = useApp();
  const router = useRouter();

  const title = useMemo(() => (isSignup ? "Create your FitPath account" : "Welcome back"), [isSignup]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (!isValidEmail(email)) next.email = "Enter a valid email address.";
    const pwd = passwordError(password);
    if (pwd) next.password = pwd;
    if (isSignup && password !== confirm) next.confirm = "Passwords do not match.";
    setErrors(next);
    setFormError("");
    if (Object.keys(next).length) return;

    setSubmitting(true);
    const error = isSignup ? await signup(email, password) : await login(email, password);
    setSubmitting(false);
    if (error) {
      setFormError(error);
      return;
    }
    router.push(getStore().profiles[email.trim().toLowerCase()] ? "/dashboard" : "/profile");
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-2 md:items-center">
      <div>
        <p className="text-sm uppercase tracking-[0.2em] text-muted">Account</p>
        <h1 className="mt-2 text-3xl font-semibold md:text-4xl">{title}</h1>
        <p className="mt-3 text-muted">
          {isSignup
            ? "Sign up to build a bulk or cut plan from your details."
            : "Log in to continue your plan, meals, and progress tracker."}
        </p>
      </div>
      <form onSubmit={onSubmit} className="rounded-3xl border border-line bg-card p-6" noValidate>
        {formError ? (
          <p className="mb-4 rounded-xl bg-danger/10 px-3 py-2 text-sm text-danger" role="alert">
            {formError}
          </p>
        ) : null}
        <label className="block text-sm font-medium" htmlFor="email">
          Email
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-1 w-full rounded-xl border border-line bg-background px-3 py-2.5 outline-none focus:border-accent"
        />
        <FieldError message={errors.email} />

        <label className="mt-4 block text-sm font-medium" htmlFor="password">
          Password
        </label>
        <input
          id="password"
          type="password"
          autoComplete={isSignup ? "new-password" : "current-password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mt-1 w-full rounded-xl border border-line bg-background px-3 py-2.5 outline-none focus:border-accent"
        />
        <FieldError message={errors.password} />

        {isSignup ? (
          <>
            <label className="mt-4 block text-sm font-medium" htmlFor="confirm">
              Confirm password
            </label>
            <input
              id="confirm"
              type="password"
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="mt-1 w-full rounded-xl border border-line bg-background px-3 py-2.5 outline-none focus:border-accent"
            />
            <FieldError message={errors.confirm} />
          </>
        ) : null}

        <button
          type="submit"
          disabled={submitting}
          className="mt-6 h-12 w-full rounded-full bg-accent font-semibold text-background disabled:opacity-60"
        >
          {submitting ? "Please wait…" : isSignup ? "Sign up" : "Login"}
        </button>
        <p className="mt-4 text-center text-sm text-muted">
          {isSignup ? "Already have an account?" : "New here?"}{" "}
          <button
            type="button"
            className="font-medium text-accent"
            onClick={() => {
              setIsSignup((v) => !v);
              setFormError("");
            }}
          >
            {isSignup ? "Login" : "Create an account"}
          </button>
        </p>
        <p className="mt-4 text-center text-xs text-muted">
          Demo accounts stay in this browser.{" "}
          <Link href="/" className="underline">
            Back home
          </Link>
        </p>
      </form>
      <div className="md:col-span-2">
        <HealthDisclaimer compact />
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-10 text-muted">Loading…</div>}>
      <LoginForm />
    </Suspense>
  );
}
