import { z } from "zod";

/** What every auth form action returns to its form. */
export type AuthState = {
  /** One message for the whole form (wrong password, network, etc.). */
  error?: string;
  /** Success note, e.g. "check your e-mail". */
  message?: string;
  fieldErrors?: Partial<Record<"fullName" | "email" | "password" | "confirm", string>>;
  /** Echo of safe values so the form keeps them after a failed submit (never the password). */
  values?: { fullName?: string; email?: string };
};

export const initialAuthState: AuthState = {};

const email = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Email lagbe.")
  .max(254, "Email ta onek lomba.")
  .pipe(z.email("Email ta thik moto lekho (jemon: nam@gmail.com)."));

// 8+ characters; 72 is the bcrypt limit Supabase uses.
const password = z
  .string()
  .min(8, "Password kompokkhe 8 character.")
  .max(72, "Password 72 character er beshi hobe na.");

export const signInSchema = z.object({
  email,
  password: z.string().min(1, "Password lagbe.").max(72, "Password ta onek lomba."),
});

export const signUpSchema = z.object({
  fullName: z.string().trim().min(2, "Nam kompokkhe 2 akkhor.").max(80, "Nam 80 akkhor er moddhe."),
  email,
  password,
});

export const resetRequestSchema = z.object({ email });

export const newPasswordSchema = z
  .object({ password, confirm: z.string() })
  .refine((v) => v.password === v.confirm, {
    message: "Duita password mile nai.",
    path: ["confirm"],
  });

/** First message per field, in the shape AuthState wants. */
export function firstErrors(error: z.ZodError): AuthState["fieldErrors"] {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "");
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}

/** FormData value as a string ("" when missing or a file). */
export function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}
