import { auth } from "@clerk/nextjs/server";
// Keep demo routes accessible; with Clerk configured, authorize each resource.
export async function requireCreatorSession() {
  if (process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) await auth.protect();
}
