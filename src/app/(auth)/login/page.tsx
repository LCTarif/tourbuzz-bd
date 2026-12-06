import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/forms";
import { PermitCard } from "@/components/auth/permit-card";
import { FormSkeleton } from "../form-skeleton";

export const metadata: Metadata = { title: "Login — TourBuzz BD" };

export default function LoginPage() {
  return (
    <PermitCard
      serial="Trailhead check-in · Form L-1"
      title="Abar shagotom!"
      intro="Tomar email ar password diye basecamp e dhuko."
    >
      <Suspense fallback={<FormSkeleton />}>
        <LoginForm />
      </Suspense>
    </PermitCard>
  );
}
