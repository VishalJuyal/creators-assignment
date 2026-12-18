import { requireCreatorSession } from "@/lib/auth";
import { Onboarding, ClerkOnboarding } from "@/components/onboarding";
export default async function Page() {
  await requireCreatorSession();
  return process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? (
    <ClerkOnboarding />
  ) : (
    <Onboarding />
  );
}
