"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useActionState, useState, type InputHTMLAttributes } from "react";
import { Button } from "@/components/jungle/button";
import { Field, Input } from "@/components/jungle/field";
import { initialAuthState, type AuthState } from "@/lib/auth-schemas";
import { requestPasswordReset, signIn, signUp, updatePassword } from "@/lib/auth-actions";
import { createClient } from "@/lib/supabase/client";
import { FormNote } from "./permit-card";

const GOOGLE_ON = process.env.NEXT_PUBLIC_GOOGLE_AUTH === "on";

/** Messages for ?error= / ?signed_out= on the login page. */
const NOTICES: Record<string, { tone: "error" | "ok"; text: string }> = {
  link: { tone: "error", text: "Link ta kaj korche na ba meyad shesh. Abar chesta koro." },
  "other-browser": {
    tone: "ok",
    text: "Email confirm hoye gese! Link ta onno browser e khulechho, tai ekhane email ar password diye login koro. (Password reset er link hole, je browser e reset chaiyechile sekhane kholo.)",
  },
  oauth: { tone: "error", text: "Google diye login hoy nai. Abar chesta koro." },
  session: { tone: "error", text: "Session shesh hoye gese. Abar login koro." },
  signed_out: { tone: "ok", text: "Logout hoye gecho. Abar dekha hobe trail e!" },
};

/** Shared props for an input inside a <Field>: ids for error/hint and aria-invalid. */
function fieldProps(id: string, error?: string) {
  return {
    id,
    name: id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : undefined,
  } as const;
}

/** Password input with a show/hide toggle (44px target). */
function PasswordInput(props: InputHTMLAttributes<HTMLInputElement>) {
  const [shown, setShown] = useState(false);
  return (
    <div className="relative">
      <Input {...props} type={shown ? "text" : "password"} className="pr-16" />
      <button
        type="button"
        onClick={() => setShown((s) => !s)}
        aria-pressed={shown}
        aria-controls={props.id}
        className="absolute bottom-0 right-0 min-h-11 px-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted hover:text-text"
      >
        {shown ? "Lukao" : "Dekhao"}
      </button>
    </div>
  );
}

function OrDivider() {
  return (
    <div
      className="flex items-center gap-3 text-xs uppercase tracking-[0.2em] text-muted"
      aria-hidden="true"
    >
      <span className="h-px flex-1 border-t border-dashed border-line-strong" />
      ba
      <span className="h-px flex-1 border-t border-dashed border-line-strong" />
    </div>
  );
}

/** "Continue with Google". Hidden until the Google provider is switched on (NEXT_PUBLIC_GOOGLE_AUTH=on). */
function GoogleButton({ next }: { next: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (!GOOGLE_ON) return null;

  async function go() {
    setBusy(true);
    setError("");
    const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(next || "/basecamp")}`;
    const { error: err } = await createClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo },
    });
    if (err) {
      setError("Google e jaoa gelo na. Abar chesta koro.");
      setBusy(false);
    }
  }

  return (
    <>
      <OrDivider />
      {error ? <FormNote tone="error">{error}</FormNote> : null}
      <Button variant="outline" size="lg" onClick={go} disabled={busy}>
        <GoogleMark />
        {busy ? "Google e jacchi…" : "Google diye cholo"}
      </Button>
    </>
  );
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.7Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.9-3c-1 .7-2.4 1.1-4 1.1-3.1 0-5.7-2.1-6.6-4.9h-4v3.1A12 12 0 0 0 12 24Z"
      />
      <path fill="#FBBC05" d="M5.4 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1Z" />
      <path
        fill="#EA4335"
        d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.4 6.6l4 3.1C6.3 6.9 8.9 4.8 12 4.8Z"
      />
    </svg>
  );
}

function StateNotes({ state }: { state: AuthState }) {
  return (
    <>
      {state.error ? <FormNote tone="error">{state.error}</FormNote> : null}
      {state.message ? <FormNote tone="ok">{state.message}</FormNote> : null}
    </>
  );
}

const linkClass =
  "font-semibold text-text underline decoration-sunrise decoration-2 underline-offset-4 hover:decoration-[var(--focus)]";

export function LoginForm() {
  const params = useSearchParams();
  const next = params.get("next") ?? "";
  const notice =
    NOTICES[params.get("error") ?? ""] ?? (params.get("signed_out") ? NOTICES.signed_out : null);
  const [state, action, pending] = useActionState(signIn, initialAuthState);
  const e = state.fieldErrors ?? {};

  return (
    <div className="flex flex-col gap-5">
      <form action={action} noValidate className="flex flex-col gap-5">
        {notice && !state.error ? <FormNote tone={notice.tone}>{notice.text}</FormNote> : null}
        <StateNotes state={state} />
        <input type="hidden" name="next" value={next} />
        <Field id="email" label="Email" error={e.email}>
          <Input
            {...fieldProps("email", e.email)}
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            defaultValue={state.values?.email}
            placeholder="nam@gmail.com"
          />
        </Field>
        <Field id="password" label="Password" error={e.password}>
          <PasswordInput
            {...fieldProps("password", e.password)}
            autoComplete="current-password"
            required
          />
        </Field>
        <Link href="/forgot-password" className={`-mt-2 self-end text-sm ${linkClass}`}>
          Password bhule gecho?
        </Link>
        <Button type="submit" variant="cta" size="lg" disabled={pending}>
          {pending ? "Permit check hocche…" : "Basecamp e dhuko"}
        </Button>
      </form>
      <GoogleButton next={next} />
      <p className="text-[15px] text-muted">
        Notun traveller?{" "}
        <Link
          href={next ? `/signup?next=${encodeURIComponent(next)}` : "/signup"}
          className={linkClass}
        >
          Permit nao (sign up)
        </Link>
      </p>
    </div>
  );
}

export function SignupForm() {
  const params = useSearchParams();
  const next = params.get("next") ?? "";
  const [state, action, pending] = useActionState(signUp, initialAuthState);
  const e = state.fieldErrors ?? {};

  if (state.message) {
    return (
      <div className="flex flex-col gap-5">
        <FormNote tone="ok">{state.message}</FormNote>
        <p className="text-[15px] text-muted">
          Mail ashe nai? Spam folder dekho, ba 1 minute por abar sign up koro.
        </p>
        <Link href="/login" className={linkClass}>
          Login page e jao
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <form action={action} noValidate className="flex flex-col gap-5">
        <StateNotes state={state} />
        <input type="hidden" name="next" value={next} />
        <Field
          id="fullName"
          label="Tomar nam"
          error={e.fullName}
          hint="Group er sobai ei nam dekhbe."
        >
          <Input
            {...fieldProps("fullName", e.fullName)}
            aria-describedby={e.fullName ? "fullName-error" : "fullName-hint"}
            autoComplete="name"
            required
            maxLength={80}
            defaultValue={state.values?.fullName}
            placeholder="Rafi Ahmed"
          />
        </Field>
        <Field id="email" label="Email" error={e.email}>
          <Input
            {...fieldProps("email", e.email)}
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            defaultValue={state.values?.email}
            placeholder="nam@gmail.com"
          />
        </Field>
        <Field id="password" label="Password" error={e.password} hint="Kompokkhe 8 character.">
          <PasswordInput
            {...fieldProps("password", e.password)}
            aria-describedby={e.password ? "password-error" : "password-hint"}
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={72}
          />
        </Field>
        <Button type="submit" variant="cta" size="lg" disabled={pending}>
          {pending ? "Permit lekha hocche…" : "Permit nao"}
        </Button>
      </form>
      <GoogleButton next={next} />
      <p className="text-[15px] text-muted">
        Age theke account ache?{" "}
        <Link
          href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"}
          className={linkClass}
        >
          Login koro
        </Link>
      </p>
    </div>
  );
}

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, initialAuthState);
  const e = state.fieldErrors ?? {};

  return (
    <div className="flex flex-col gap-5">
      <form action={action} noValidate className="flex flex-col gap-5">
        <StateNotes state={state} />
        {!state.message ? (
          <>
            <Field id="email" label="Account er email" error={e.email}>
              <Input
                {...fieldProps("email", e.email)}
                type="email"
                autoComplete="email"
                inputMode="email"
                required
                defaultValue={state.values?.email}
                placeholder="nam@gmail.com"
              />
            </Field>
            <Button type="submit" variant="primary" size="lg" disabled={pending}>
              {pending ? "Pathacchi…" : "Reset link pathao"}
            </Button>
          </>
        ) : null}
      </form>
      <Link href="/login" className={`text-[15px] ${linkClass}`}>
        Login e fire jao
      </Link>
    </div>
  );
}

export function ResetPasswordForm() {
  const [state, action, pending] = useActionState(updatePassword, initialAuthState);
  const e = state.fieldErrors ?? {};

  return (
    <form action={action} noValidate className="flex flex-col gap-5">
      <StateNotes state={state} />
      <Field id="password" label="Notun password" error={e.password} hint="Kompokkhe 8 character.">
        <PasswordInput
          {...fieldProps("password", e.password)}
          aria-describedby={e.password ? "password-error" : "password-hint"}
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={72}
        />
      </Field>
      <Field id="confirm" label="Abar lekho" error={e.confirm}>
        <PasswordInput {...fieldProps("confirm", e.confirm)} autoComplete="new-password" required />
      </Field>
      <Button type="submit" variant="cta" size="lg" disabled={pending}>
        {pending ? "Save hocche…" : "Password save koro"}
      </Button>
    </form>
  );
}
