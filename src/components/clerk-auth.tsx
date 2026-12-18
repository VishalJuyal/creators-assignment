"use client";
import { useRef } from "react";
import { useSignIn, useSignUp } from "@clerk/nextjs/legacy";
import { AuthFlow, type AuthAdapter } from "./auth-flow";
export default function ClerkAuth() {
  const si = useSignIn();
  const su = useSignUp();
  const mode = useRef<"signin" | "signup" | "trust">("signin");
  const identifier = useRef("");
  const phone = useRef(false);
  const factor = useRef("");
  const errorMessage = (e: unknown) => {
    const err = e as {
      errors?: { longMessage?: string; message?: string; code?: string }[];
      message?: string;
    };
    return Error(
      err.errors?.[0]?.longMessage ||
        err.errors?.[0]?.message ||
        err.message ||
        "Unable to continue. Please try again.",
    );
  };
  const requireReady = () => {
    if (!si.signIn || !su.signUp || !si.setActive)
      throw Error("Authentication is loading. Please try again.");
  };
  const complete = async (session: string | null) => {
    if (!session)
      throw Error(
        "Additional verification is required. Please check your Clerk authentication settings.",
      );
    await si.setActive!({ session });
  };
  const adapter: AuthAdapter = {
    ready: !!si.isLoaded && !!su.isLoaded,
    demo: false,
    begin: async (id, isPhone) => {
      requireReady();
      identifier.current = id;
      phone.current = isPhone;
      if (isPhone && process.env.NEXT_PUBLIC_ENABLE_PHONE_AUTH !== "true")
        throw Error(
          "SMS sign-in is not enabled for this app. Please continue with email or Google.",
        );
      try {
        await si.signIn!.create({ identifier: id });
        mode.current = "signin";
        if (isPhone) {
          const f = si.signIn!.supportedFirstFactors?.find(
            (f) => f.strategy === "phone_code",
          );
          if (!f || !("phoneNumberId" in f))
            throw Error("Phone sign-in is not enabled for this account.");
          factor.current = f.phoneNumberId;
          await si.signIn!.prepareFirstFactor({
            strategy: "phone_code",
            phoneNumberId: f.phoneNumberId,
          });
          return "otp";
        }
        return "password";
      } catch (e) {
        const err = e as { errors?: { code: string }[] };
        if (err.errors?.some((x) => x.code === "form_identifier_not_found")) {
          mode.current = "signup";
          if (isPhone) {
            await su.signUp!.create({ phoneNumber: id });
            await su.signUp!.preparePhoneNumberVerification({
              strategy: "phone_code",
            });
            return "otp";
          }
          return "create";
        }
        throw errorMessage(e);
      }
    },
    password: async (password, signup) => {
      try {
        requireReady();
        if (signup) {
          mode.current = "signup";
          await su.signUp!.create({
            emailAddress: identifier.current,
            password,
          });
          await su.signUp!.prepareEmailAddressVerification({
            strategy: "email_code",
          });
          return "otp";
        }
        const result = await si.signIn!.attemptFirstFactor({
          strategy: "password",
          password,
        });
        if (result.status === "complete") {
          await complete(result.createdSessionId);
          return "done";
        }
        if (result.status === "needs_second_factor") {
          const f = result.supportedSecondFactors?.find(
            (f) => f.strategy === "email_code",
          );
          if (f && "emailAddressId" in f) {
            mode.current = "trust";
            factor.current = f.emailAddressId;
            await si.signIn!.prepareSecondFactor({
              strategy: "email_code",
              emailAddressId: f.emailAddressId,
            });
            return "otp";
          }
        }
        throw Error(
          "This account requires another verification method. Enable email verification in Clerk for this flow.",
        );
      } catch (e) {
        throw errorMessage(e);
      }
    },
    verify: async (code) => {
      try {
        requireReady();
        if (mode.current === "signup") {
          const r = phone.current
            ? await su.signUp!.attemptPhoneNumberVerification({ code })
            : await su.signUp!.attemptEmailAddressVerification({ code });
          if (r.status !== "complete")
            throw Error(
              "Account setup needs additional fields. Configure Clerk to require only email/password or phone for sign-up.",
            );
          await complete(r.createdSessionId);
        } else {
          const r =
            mode.current === "trust"
              ? await si.signIn!.attemptSecondFactor({
                  strategy: "email_code",
                  code,
                })
              : await si.signIn!.attemptFirstFactor({
                  strategy: "phone_code",
                  code,
                });
          if (r.status !== "complete")
            throw Error("Additional verification is required.");
          await complete(r.createdSessionId);
        }
        return "done";
      } catch (e) {
        throw errorMessage(e);
      }
    },
    resend: async () => {
      try {
        if (mode.current === "signup") {
          if (phone.current)
            await su.signUp!.preparePhoneNumberVerification({
              strategy: "phone_code",
            });
          else
            await su.signUp!.prepareEmailAddressVerification({
              strategy: "email_code",
            });
        } else if (mode.current === "trust")
          await si.signIn!.prepareSecondFactor({
            strategy: "email_code",
            emailAddressId: factor.current,
          });
        else
          await si.signIn!.prepareFirstFactor({
            strategy: "phone_code",
            phoneNumberId: factor.current,
          });
      } catch (e) {
        throw errorMessage(e);
      }
    },
    recover: async (email) => {
      try {
        requireReady();
        await si.signIn!.create({
          strategy: "reset_password_email_code",
          identifier: email,
        });
      } catch (e) {
        throw errorMessage(e);
      }
    },
    reset: async (code, password) => {
      try {
        const r = await si.signIn!.attemptFirstFactor({
          strategy: "reset_password_email_code",
          code,
          password,
        });
        if (r.status !== "complete")
          throw Error(
            "Additional verification is required to reset this account.",
          );
        await complete(r.createdSessionId);
      } catch (e) {
        throw errorMessage(e);
      }
    },
    social: async (provider) => {
      try {
        requireReady();
        await si.signIn!.authenticateWithRedirect({
          strategy: provider === "google" ? "oauth_google" : "oauth_apple",
          redirectUrl: "/sso-callback",
          redirectUrlComplete: "/onboarding",
        });
      } catch (e) {
        throw errorMessage(e);
      }
    },
  };
  return <AuthFlow adapter={adapter} />;
}
