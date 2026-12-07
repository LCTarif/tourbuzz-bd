import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { safeNext } from "@/lib/safe-next";
import { createClient } from "@/lib/supabase/server";

const OTP_TYPES: EmailOtpType[] = [
  "signup",
  "email",
  "recovery",
  "invite",
  "magiclink",
  "email_change",
];

/**
 * E-mail links land here: sign-up confirmation and password reset.
 * Handles both link styles: ?token_hash=&type= (works on any device) and ?code= (PKCE).
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const code = searchParams.get("code");
  const next = safeNext(searchParams.get("next"));

  const supabase = await createClient();
  let ok = false;
  let failure = "link";

  if (tokenHash && type && OTP_TYPES.includes(type)) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    ok = !error;
  } else if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    ok = !error;
    // A ?code= link only works in the browser that asked for it. Supabase has already
    // confirmed the e-mail by now, so the person just needs to log in here.
    if (error) failure = "other-browser";
  }

  // A recovery link always continues to the new-password page.
  const target = ok ? (type === "recovery" ? "/reset-password" : next) : `/login?error=${failure}`;
  return NextResponse.redirect(new URL(target, request.nextUrl.origin));
}
