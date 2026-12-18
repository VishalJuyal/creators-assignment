"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Smartphone,
  Mail,
  Eye,
  EyeOff,
  LoaderCircle,
  CheckCircle2,
} from "lucide-react";
import { AuthBackground, DemoHelp } from "./ui";
import { writeLocal } from "@/lib/storage";
export type AuthStep =
  "entry" | "password" | "create" | "otp" | "reset" | "inbox" | "new-password";
export type AuthAdapter = {
  ready: boolean;
  demo: boolean;
  begin: (id: string, phone: boolean) => Promise<AuthStep>;
  password: (password: string, signup: boolean) => Promise<AuthStep | "done">;
  verify: (code: string) => Promise<"done">;
  resend: () => Promise<void>;
  recover: (email: string) => Promise<void>;
  reset: (code: string, password: string) => Promise<void>;
  social: (provider: "google" | "apple") => Promise<void>;
};
function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M21.6 12.23c0-.71-.06-1.39-.18-2.05H12v3.88h5.38a4.6 4.6 0 0 1-2 3.02v2.51h3.24c1.9-1.75 2.98-4.33 2.98-7.36Z"
      />
      <path
        fill="#34A853"
        d="M12 22c2.7 0 4.96-.9 6.62-2.41l-3.24-2.51c-.9.6-2.04.97-3.38.97-2.6 0-4.81-1.76-5.6-4.12H3.05v2.59A10 10 0 0 0 12 22Z"
      />
      <path
        fill="#FBBC05"
        d="M6.4 13.93a6 6 0 0 1 0-3.86V7.48H3.05a10 10 0 0 0 0 9.04l3.35-2.59Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.95c1.47 0 2.79.5 3.83 1.5l2.88-2.88A9.6 9.6 0 0 0 12 2a10 10 0 0 0-8.95 5.48l3.35 2.59A5.98 5.98 0 0 1 12 5.95Z"
      />
    </svg>
  );
}
function AppleIcon() {
  return (
    <svg
      width="19"
      height="22"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M17.1 12.5c0-2 1.6-3 1.7-3.1-1-1.4-2.5-1.6-3-1.6-1.3-.1-2.5.8-3.1.8-.6 0-1.6-.8-2.6-.8-1.4 0-2.8.9-3.5 2.1-1.5 2.6-.4 6.5 1 8.6.7 1 1.5 2.1 2.6 2 1-.1 1.4-.7 2.7-.7 1.2 0 1.6.7 2.7.6 1.1 0 1.8-1 2.5-2 .8-1.2 1.1-2.3 1.2-2.4-.1 0-2.2-.8-2.2-3.5ZM15 6.4c.6-.8 1.1-1.8 1-2.9-1 .1-2.1.7-2.8 1.5-.6.7-1.2 1.8-1 2.8 1 .1 2.1-.6 2.8-1.4Z" />
    </svg>
  );
}
export function DemoAuth() {
  const identifier = useRef("");
  const router = useRouter();
  const adapter: AuthAdapter = {
    ready: true,
    demo: true,
    begin: async (id, phone) => {
      identifier.current = id;
      return phone
        ? "otp"
        : id.toLowerCase() === "aanya@example.com"
          ? "password"
          : "create";
    },
    password: async (p, signup) => {
      if (!signup && p !== "Creator123!")
        throw Error("Incorrect password. Please try again.");
      return signup ? "otp" : "done";
    },
    verify: async (code) => {
      if (code !== "123456")
        throw Error("Incorrect code. Please check and try again.");
      return "done";
    },
    resend: async () => {},
    recover: async () => {},
    reset: async (code) => {
      if (code !== "123456") throw Error("Incorrect code. Please try again.");
    },
    social: async () => {
      writeLocal("session", { demo: true });
      router.push("/onboarding");
    },
  };
  return <AuthFlow adapter={adapter} />;
}
export function AuthFlow({ adapter }: { adapter: AuthAdapter }) {
  const router = useRouter();
  const [step, setStep] = useState<AuthStep>("entry");
  const [phone, setPhone] = useState(false);
  const [country, setCountry] = useState("+91");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [newAccount, setNewAccount] = useState(false);
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  useEffect(() => {
    if (!countdown) return;
    const t = setTimeout(() => setCountdown((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);
  const go = (s: AuthStep) => {
    setError("");
    setPassword("");
    setCode("");
    setStep(s);
  };
  const finish = () => {
    if (adapter.demo) writeLocal("session", { demo: true });
    router.push(newAccount || phone ? "/onboarding" : "/bookings");
  };
  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try {
      await fn();
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  };
  async function submit() {
    await run(async () => {
      if (step === "entry") {
        if (
          phone
            ? !/^\d{7,15}$/.test(identifier.replace(/[\s-]/g, ""))
            : !/^\S+@\S+\.\S+$/.test(identifier)
        )
          throw Error(
            phone
              ? "Enter a valid mobile number."
              : "Please enter a valid email address.",
          );
        const next = await adapter.begin(
          phone
            ? country + identifier.replace(/[\s-]/g, "")
            : identifier.trim(),
          phone,
        );
        setNewAccount(next === "create");
        setStep(next);
        if (next === "otp") setCountdown(30);
      } else if (step === "password" || step === "create") {
        if (step === "create" && password.length < 8)
          throw Error("Use at least 8 characters for your password.");
        const next = await adapter.password(password, step === "create");
        if (next === "done") finish();
        else {
          setStep(next);
          setCountdown(30);
        }
      } else if (step === "otp") {
        await adapter.verify(code);
        finish();
      } else if (step === "reset") {
        if (!/^\S+@\S+\.\S+$/.test(identifier))
          throw Error("Please enter a valid email address.");
        await adapter.recover(identifier);
        setStep("inbox");
        setCountdown(30);
      } else if (step === "new-password") {
        if (password.length < 8)
          throw Error("Use at least 8 characters for your password.");
        await adapter.reset(code, password);
        router.push("/bookings");
      }
    });
  }
  const title =
    step === "entry"
      ? "Welcome to Creators.app"
      : step === "password"
        ? "Welcome back"
        : step === "create"
          ? "Create your account"
          : step === "otp"
            ? "Verify your " + (phone ? "mobile number" : "email")
            : step === "reset"
              ? "Reset your password"
              : step === "inbox"
                ? "Check your inbox"
                : "Create a new password";
  const subtitle =
    step === "entry"
      ? "Please sign in or sign up below."
      : step === "password"
        ? "Enter your password to continue."
        : step === "create"
          ? "Set a password to get started."
          : step === "otp"
            ? `Enter the 6-digit code ${adapter.demo ? "for" : "sent to"} ${phone ? country + " " : ""}${identifier}.`
            : step === "reset"
              ? "Enter your email to reset your password."
              : step === "inbox"
                ? `We ${adapter.demo ? "have a demo reset code ready" : "sent a password reset code"} for ${identifier}.`
                : "Choose a strong password for your account.";
  return (
    <main className="auth-page">
      <AuthBackground />
      <section className="auth-card" aria-labelledby="auth-title">
        <div className="auth-content">
          {step !== "entry" && (
            <button
              aria-label="Go back"
              className="auth-back icon-button"
              onClick={() => go("entry")}
            >
              <ArrowLeft size={19} />
            </button>
          )}
          <div className={`auth-symbol ${step === "entry" ? "checker" : ""}`}>
            {step === "inbox" ? (
              <Mail size={30} />
            ) : step === "otp" ? (
              <Smartphone size={30} />
            ) : step !== "entry" ? (
              <span className="brand-mark" />
            ) : null}
          </div>
          <h1 id="auth-title">{title}</h1>
          <p className="auth-subtitle">{subtitle}</p>
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              void submit();
            }}
          >
            {(step === "entry" || step === "reset") && (
              <>
                <div className="field-label-row">
                  <label htmlFor="identifier">
                    {phone && step === "entry" ? "Mobile number" : "Email"}
                  </label>
                  {step === "entry" && (
                    <button
                      type="button"
                      className="text-button"
                      onClick={() => {
                        setPhone(!phone);
                        setIdentifier("");
                        setError("");
                      }}
                    >
                      {phone ? <Mail size={14} /> : <Smartphone size={14} />}{" "}
                      {phone ? "Use Email" : "Use Mobile Number"}
                    </button>
                  )}
                </div>
                <div className="phone-input">
                  {phone && step === "entry" && (
                    <select
                      aria-label="Country calling code"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                    >
                      <option>+91</option>
                      <option>+1</option>
                      <option>+44</option>
                      <option>+61</option>
                    </select>
                  )}
                  <input
                    id="identifier"
                    autoComplete={phone ? "tel-national" : "email"}
                    inputMode={phone ? "tel" : "email"}
                    type={phone ? "tel" : "email"}
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder={
                      phone ? "Enter mobile number" : "Enter your email"
                    }
                    aria-invalid={!!error}
                    aria-describedby={error ? "auth-error" : undefined}
                  />
                </div>
              </>
            )}
            {(step === "password" ||
              step === "create" ||
              step === "new-password") && (
              <>
                {step !== "new-password" && (
                  <div className="email-summary">
                    <Mail size={15} />
                    <span>{identifier}</span>
                    <button
                      type="button"
                      className="text-button"
                      onClick={() => go("entry")}
                    >
                      Change
                    </button>
                  </div>
                )}
                <label htmlFor="password">
                  {step === "new-password" ? "New password" : "Password"}
                </label>
                <div className="password-input">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={
                      step === "password" ? "current-password" : "new-password"
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      step === "password"
                        ? "Enter your password"
                        : "Create a password"
                    }
                    aria-invalid={!!error}
                  />
                  <button
                    type="button"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {step === "password" ? (
                  <button
                    type="button"
                    className="text-button forgot"
                    onClick={() => go("reset")}
                  >
                    Forgot password?
                  </button>
                ) : (
                  <p className="field-hint">Use at least 8 characters.</p>
                )}
              </>
            )}
            {(step === "otp" || step === "new-password") && (
              <>
                <label className="sr-only" htmlFor="otp-0">
                  Verification code
                </label>
                <div
                  className="otp-row"
                  onPaste={(e) => {
                    e.preventDefault();
                    const v = e.clipboardData
                      .getData("text")
                      .replace(/\D/g, "")
                      .slice(0, 6);
                    setCode(v);
                    refs.current[Math.min(v.length, 5)]?.focus();
                  }}
                >
                  {Array.from({ length: 6 }, (_, i) => (
                    <input
                      key={i}
                      ref={(el) => {
                        refs.current[i] = el;
                      }}
                      id={`otp-${i}`}
                      aria-label={`Code digit ${i + 1}`}
                      inputMode="numeric"
                      autoComplete={i === 0 ? "one-time-code" : "off"}
                      maxLength={1}
                      value={code[i] || ""}
                      onChange={(e) => {
                        const v = e.target.value.replace(/\D/g, "");
                        const a = code.padEnd(6, " ").split("");
                        a[i] = v || " ";
                        setCode(a.join("").trimEnd());
                        if (v) refs.current[i + 1]?.focus();
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Backspace" && !code[i])
                          refs.current[i - 1]?.focus();
                        if (e.key === "ArrowLeft") refs.current[i - 1]?.focus();
                        if (e.key === "ArrowRight")
                          refs.current[i + 1]?.focus();
                      }}
                    />
                  ))}
                </div>
                {adapter.demo && (
                  <p className="field-hint">
                    Demo verification code: <strong>123456</strong>
                  </p>
                )}
              </>
            )}
            {error && (
              <p id="auth-error" role="alert" className="field-error">
                {error}
              </p>
            )}
            {step !== "inbox" && (
              <button
                className="button primary full auth-submit"
                disabled={
                  busy ||
                  !adapter.ready ||
                  (step === "entry" && !identifier) ||
                  (step === "password" && !password) ||
                  (step === "create" && !password) ||
                  (step === "otp" && !/^\d{6}$/.test(code))
                }
              >
                {busy ? <LoaderCircle className="spin" size={18} /> : null}
                {step === "entry"
                  ? phone
                    ? "Continue with Mobile"
                    : "Continue with Email"
                  : step === "password"
                    ? "Sign in"
                    : step === "create"
                      ? "Create account"
                      : step === "otp"
                        ? "Verify & continue"
                        : step === "reset"
                          ? "Send reset code"
                          : "Reset password"}
              </button>
            )}
            {step === "inbox" && (
              <>
                <div className="mail-success">
                  <CheckCircle2 size={28} />
                </div>
                <button
                  type="button"
                  className="button primary full"
                  onClick={() => go("new-password")}
                >
                  Enter reset code
                </button>
                <p className="field-hint">
                  Check your spam folder if you don’t see it.
                </p>
              </>
            )}
            {(step === "otp" || step === "inbox") && (
              <p className="resend-row">
                Didn’t get it?{" "}
                <button
                  type="button"
                  className="text-button"
                  disabled={countdown > 0 || busy}
                  onClick={() =>
                    void run(async () => {
                      if (step === "inbox") await adapter.recover(identifier);
                      else await adapter.resend();
                      setCountdown(30);
                    })
                  }
                >
                  {countdown ? `Resend in ${countdown}s` : "Resend code"}
                </button>
              </p>
            )}
            <div id="clerk-captcha" />
          </form>
        </div>
        {step === "entry" && (
          <div className="social-buttons">
            <button
              className="button social"
              disabled={busy || !adapter.ready}
              onClick={() => void run(() => adapter.social("google"))}
            >
              <GoogleIcon />
              Sign in with Google
            </button>
            <button
              className="button social"
              disabled={busy || !adapter.ready}
              onClick={() => void run(() => adapter.social("apple"))}
            >
              <AppleIcon />
              Sign in with Apple
            </button>
            {adapter.demo && (
              <span className="social-note">
                Demo mode · social buttons preview onboarding
              </span>
            )}
          </div>
        )}
      </section>
      {adapter.demo && <DemoHelp />}
    </main>
  );
}
