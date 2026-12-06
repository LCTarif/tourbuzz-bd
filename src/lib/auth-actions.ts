"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  type AuthState,
  firstErrors,
  newPasswordSchema,
  resetRequestSchema,
  signInSchema,
  signUpSchema,
  text,
} from "./auth-schemas";
import { safeNext } from "./safe-next";
import { siteUrl } from "./supabase/env";
import { createClient } from "./supabase/server";

/**
 * Where e-mail links should come back to. Uses the address the form was posted from
 * (so localhost and the live site both work); Supabase still checks it against the
 * allowed Redirect URLs list, so a forged Origin header cannot send links elsewhere.
 */
async function origin() {
  const value = (await headers()).get("origin");
  return value && /^https?:\/\/[^/]+$/.test(value) ? value : siteUrl();
}

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const values = { email: text(formData, "email").trim() };
  const parsed = signInSchema.safeParse({
    email: values.email,
    password: text(formData, "password"),
  });
  if (!parsed.success) return { fieldErrors: firstErrors(parsed.error), values };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    if (error.code === "email_not_confirmed") {
      return { error: "Email ekhono confirm hoy nai. Inbox (ar Spam) e link ta khujo.", values };
    }
    if (error.status === 429) {
      return { error: "Onek bar chesta hoyeche. Ektu por abar try koro.", values };
    }
    // Same message for unknown email and wrong password, so nobody can probe accounts.
    return { error: "Email ba password mile nai.", values };
  }

  redirect(safeNext(text(formData, "next")));
}

export async function signUp(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const values = {
    fullName: text(formData, "fullName").trim(),
    email: text(formData, "email").trim(),
  };
  const parsed = signUpSchema.safeParse({ ...values, password: text(formData, "password") });
  if (!parsed.success) return { fieldErrors: firstErrors(parsed.error), values };

  const next = safeNext(text(formData, "next"));
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.fullName },
      emailRedirectTo: `${await origin()}/auth/confirm?next=${encodeURIComponent(next)}`,
    },
  });

  if (error) {
    if (error.code === "weak_password")
      return { fieldErrors: { password: "Aro shokto password dao." }, values };
    if (error.status === 429)
      return { error: "Onek bar chesta hoyeche. Kichukkhon por try koro.", values };
    if (error.code === "user_already_exists") {
      return { error: "Ei email e account ache. Login koro ba password reset koro.", values };
    }
    if (error.code === "email_address_invalid" || error.code === "email_address_not_authorized") {
      return {
        fieldErrors: { email: "Ei email e mail pathano jacche na. Onno email dao." },
        values,
      };
    }
    return { error: "Account banano gelo na. Abar try koro.", values };
  }

  // E-mail confirmation off (local testing): already signed in.
  if (data.session) redirect(next);

  return {
    message: `Permit pathano hoyeche! ${parsed.data.email} e ekta confirm link gese. Link e click korlei basecamp e dhukbe.`,
  };
}

export async function requestPasswordReset(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const values = { email: text(formData, "email").trim() };
  const parsed = resetRequestSchema.safeParse(values);
  if (!parsed.success) return { fieldErrors: firstErrors(parsed.error), values };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${await origin()}/auth/confirm?next=/reset-password`,
  });
  if (error?.status === 429)
    return { error: "Onek bar chesta hoyeche. Ektu por try koro.", values };

  // Same answer whether or not the account exists.
  return { message: "Ei email e account thakle, password bodlanor link pathano hoyeche." };
}

export async function updatePassword(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = newPasswordSchema.safeParse({
    password: text(formData, "password"),
    confirm: text(formData, "confirm"),
  });
  if (!parsed.success) return { fieldErrors: firstErrors(parsed.error) };

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims?.sub) redirect("/login?error=session");

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) {
    if (error.code === "same_password") {
      return { fieldErrors: { password: "Ager password theke alada kichu dao." } };
    }
    if (error.code === "weak_password")
      return { fieldErrors: { password: "Aro shokto password dao." } };
    return { error: "Password bodlano gelo na. Link ta abar niye try koro." };
  }

  redirect("/basecamp?password=updated");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login?signed_out=1");
}
