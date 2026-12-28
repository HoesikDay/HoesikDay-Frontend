import type { Metadata } from "next";

import Onboarding from "@/components/onboarding/Onboarding";

export const metadata: Metadata = {
  title: "시작하기 | 회식날",
};

export default function OnboardingPage() {
  return <Onboarding />;
}
