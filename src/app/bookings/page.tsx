import { requireCreatorSession } from "@/lib/auth";
import Bookings from "@/components/bookings";
export default async function Page() {
  await requireCreatorSession();
  return <Bookings />;
}
