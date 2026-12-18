import { requireCreatorSession } from "@/lib/auth";
import AvailabilityPage from "@/components/availability";
export default async function Page() {
  await requireCreatorSession();
  return <AvailabilityPage />;
}
