import type { Metadata } from "next";
import { Suspense } from "react";
import { SignupForm } from "@/components/auth/forms";
import { PermitCard } from "@/components/auth/permit-card";
import { FormSkeleton } from "../form-skeleton";

export const metadata: Metadata = { title: "Sign up — TourBuzz BD" };

export default function SignupPage() {
  return (
    <PermitCard
      serial="Expedition permit · Form S-1"
      title="Notun permit"
      intro="Ekbar account banao, tarpor bondhuder trip e join koro ba nijer trip banao."
      tilt="rotate-[0.5deg]"
    >
      <Suspense fallback={<FormSkeleton />}>
        <SignupForm />
      </Suspense>
    </PermitCard>
  );
}
