import { requireCreatorSession } from "@/lib/auth";
import Website from "@/components/website";
export default async function Page() {
  await requireCreatorSession();
  return <Website />;
}
