"use client";
import { AuthenticateWithRedirectCallback } from "@clerk/nextjs";
export default function Callback() {
  return process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? (
    <AuthenticateWithRedirectCallback
      signInFallbackRedirectUrl="/onboarding"
      signUpFallbackRedirectUrl="/onboarding"
    />
  ) : (
    <p>
      Social authentication is available after configuring Clerk.{" "}
      <a href="/login">Return to login</a>
    </p>
  );
}
