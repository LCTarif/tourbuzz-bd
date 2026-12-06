import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/auth/forms";
import { PermitCard } from "@/components/auth/permit-card";

export const metadata: Metadata = { title: "Notun password — TourBuzz BD" };

/** Reached from the reset e-mail link; the proxy sends visitors without a session to /login. */
export default function ResetPasswordPage() {
  return (
    <PermitCard
      serial="Permit renewal · Form R-2"
      title="Notun password dao"
      intro="Eta mone rakhar moto kintu shokto rakho."
    >
      <ResetPasswordForm />
    </PermitCard>
  );
}
