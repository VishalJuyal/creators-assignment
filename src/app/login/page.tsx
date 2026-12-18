import { DemoAuth } from "@/components/auth-flow";
import ClerkAuth from "@/components/clerk-auth";
export default function Login() {
  return process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? (
    <ClerkAuth />
  ) : (
    <DemoAuth />
  );
}
