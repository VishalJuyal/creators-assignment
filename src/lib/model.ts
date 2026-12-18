export type Booking = {
  id: string;
  name: string;
  handle: string;
  type: "Video" | "Voice";
  duration: number;
  price: number;
  date: string;
  time: string;
  day: string;
  dayNumber: string;
  message: string;
  history: string;
  status: "pending" | "upcoming" | "declined" | "cancelled" | "completed";
  expires?: string;
  conflict?: boolean;
};
export const initialBookings: Booking[] = [
  {
    id: "priya",
    name: "Priya Sharma",
    handle: "priya.wellness",
    type: "Video",
    duration: 30,
    price: 1500,
    date: "Thu, Oct 8",
    time: "4:00 – 4:30 PM",
    day: "THU",
    dayNumber: "8",
    message:
      "Excited to chat about my wellness routine — first time booking! I’d love tips on building a morning habit.",
    history: "First-time booking",
    status: "pending",
    expires: "22h",
    conflict: true,
  },
  {
    id: "rohan",
    name: "Rohan Mehta",
    handle: "rohan.lifts",
    type: "Voice",
    duration: 15,
    price: 800,
    date: "Fri, Oct 9",
    time: "11:00 – 11:15 AM",
    day: "FRI",
    dayNumber: "9",
    message: "Quick fitness Q&A, following up on your last reel.",
    history: "Booked 2 calls before",
    status: "pending",
    expires: "40h",
  },
  {
    id: "kabir",
    name: "Kabir Singh",
    handle: "kabir.singh",
    type: "Video",
    duration: 30,
    price: 1500,
    date: "Today",
    time: "4:00 – 4:30 PM",
    day: "TODAY",
    dayNumber: "5",
    message: "Looking forward to our conversation!",
    history: "Booked 1 call before",
    status: "upcoming",
  },
  {
    id: "ananya",
    name: "Ananya Rao",
    handle: "ananya.rao",
    type: "Voice",
    duration: 15,
    price: 800,
    date: "Wed, Oct 7",
    time: "6:00 – 6:15 PM",
    day: "WED",
    dayNumber: "7",
    message: "I’d love to learn more about your creative process.",
    history: "First-time booking",
    status: "upcoming",
  },
  {
    id: "meera",
    name: "Meera Iyer",
    handle: "meera.iyer",
    type: "Video",
    duration: 30,
    price: 1500,
    date: "Sat, Oct 10",
    time: "12:00 – 12:30 PM",
    day: "SAT",
    dayNumber: "10",
    message: "A few questions about starting my wellness journey.",
    history: "First-time booking",
    status: "upcoming",
  },
  {
    id: "arjun",
    name: "Arjun Patel",
    handle: "arjun.p",
    type: "Video",
    duration: 30,
    price: 1500,
    date: "Mon, Oct 3",
    time: "2:00 – 2:30 PM",
    day: "MON",
    dayNumber: "3",
    message: "Thanks for the helpful advice!",
    history: "Booked 3 calls before",
    status: "completed",
  },
];
export type Slot = { start: string; end: string };
export type Day = { name: string; enabled: boolean; slots: Slot[] };
export type Availability = {
  days: Day[];
  timezone: string;
  breakMinutes: string;
  notice: string;
  advance: string;
  blocked: { id: string; start: string; end: string; reason: string }[];
  videoPrice: number;
  voicePrice: number;
  videoEnabled: boolean;
  voiceEnabled: boolean;
};
export const defaultAvailability: Availability = {
  days: [
    {
      name: "Monday",
      enabled: true,
      slots: [
        { start: "10:00", end: "13:00" },
        { start: "15:00", end: "18:00" },
      ],
    },
    {
      name: "Tuesday",
      enabled: true,
      slots: [
        { start: "10:00", end: "13:00" },
        { start: "14:00", end: "18:00" },
      ],
    },
    {
      name: "Wednesday",
      enabled: true,
      slots: [{ start: "10:00", end: "18:00" }],
    },
    {
      name: "Thursday",
      enabled: true,
      slots: [
        { start: "11:00", end: "13:00" },
        { start: "14:00", end: "18:00" },
      ],
    },
    {
      name: "Friday",
      enabled: true,
      slots: [{ start: "10:00", end: "16:00" }],
    },
    {
      name: "Saturday",
      enabled: true,
      slots: [{ start: "11:00", end: "14:00" }],
    },
    { name: "Sunday", enabled: false, slots: [] },
  ],
  timezone: "Asia/Kolkata",
  breakMinutes: "15",
  notice: "24",
  advance: "30",
  blocked: [
    {
      id: "initial",
      start: "2026-10-15",
      end: "2026-10-18",
      reason: "Travelling",
    },
  ],
  videoPrice: 1500,
  voicePrice: 800,
  videoEnabled: true,
  voiceEnabled: true,
};
export function validateSlots(days: Day[]): string | null {
  for (const day of days) {
    if (!day.enabled) continue;
    if (!day.slots.length) return `Add at least one time slot for ${day.name}.`;
    const sorted = [...day.slots].sort((a, b) =>
      a.start.localeCompare(b.start),
    );
    for (let i = 0; i < sorted.length; i++) {
      const s = sorted[i];
      if (!s.start || !s.end || s.start >= s.end)
        return `${day.name}: end time must be after start time.`;
      if (i && s.start < sorted[i - 1].end)
        return `${day.name}: time slots cannot overlap.`;
    }
  }
  return null;
}
export function transitionBooking(
  bookings: Booking[],
  id: string,
  status: Booking["status"],
): Booking[] {
  return bookings.map((b) => (b.id === id ? { ...b, status } : b));
}
export const money = (n: number) => "₹" + n.toLocaleString("en-IN");
export const formatTime = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
};
