"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { loginAction } from "@/src/lib/auth/actions";
import { HouseArt } from "@/src/components/site/shared/StayArt";
import { Field, inputCls } from "../ui/primitives";

export function LoginForm({ from }: { from: string }) {
  const [state, action, pending] = useActionState(loginAction, { error: null });

  return (
    <div className="w-full max-w-sm">
      <div className="mx-auto mb-6 w-40 overflow-hidden rounded-3xl bg-tint-soft">
        <HouseArt className="block w-full" />
      </div>
      <h1 className="text-center font-display text-3xl">Jafri&rsquo;s admin</h1>
      <p className="mt-1 text-center text-ink-soft">Bookings, calendar and prices.</p>

      <form action={action} className="mt-8 space-y-4 rounded-3xl border border-line bg-white p-6">
        <input type="hidden" name="from" value={from} />
        <Field label="Username" htmlFor="username">
          <input id="username" name="username" autoComplete="username" required className={`${inputCls} h-11`} />
        </Field>
        <Field label="Password" htmlFor="password">
          <input id="password" name="password" type="password" autoComplete="current-password" required className={`${inputCls} h-11`} />
        </Field>
        {state.error && (
          <p role="alert" className="text-sm text-danger">
            That username and password don&rsquo;t match. Try again.
          </p>
        )}
        <button
          type="submit"
          disabled={pending}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-ink font-semibold text-white disabled:cursor-not-allowed disabled:opacity-55"
        >
          {pending && <Loader2 size={17} className="animate-spin" aria-hidden />}
          Log in
        </button>
      </form>
    </div>
  );
}
