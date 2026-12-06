import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/auth/forms";
import { PermitCard } from "@/components/auth/permit-card";

export const metadata: Metadata = { title: "Password bhule gecho — TourBuzz BD" };

export default function ForgotPasswordPage() {
  return (
    <PermitCard
      serial="Lost permit · Form R-1"
      title="Password bhule gecho?"
      intro="Kono shomossha nai. Email dao, ekta link pathabo."
    >
      <ForgotPasswordForm />
    </PermitCard>
  );
}
