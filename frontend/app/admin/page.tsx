type Room = { id: number; name: string };
type Booking = { id: string; room: Room; userName: string; startTime: string; endTime: string; totalPrice: number; status: string };

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4001";

export default async function AdminPage() {
  const bookingsRes = await fetch(`${API_URL}/api/bookings`, { cache: "no-store" });
  const bookings: Booking[] = await bookingsRes.json();
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">Admin</h1>
      <div className="rounded-lg border border-zinc-200 bg-white shadow-sm p-4">
        <BookingsTable bookings={bookings} />
      </div>
      <AnalyticsPanel />
    </div>
  );
}

import BookingsTable from "./BookingsTable";
import AnalyticsPanel from "./AnalyticsPanel";