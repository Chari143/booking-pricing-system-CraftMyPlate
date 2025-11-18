"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

function BookContent() {
  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4001";
  type Room = { id: number; name: string; baseHourlyRate: number };
  type BookingResp = { bookingId: string; roomId: string; userName: string; totalPrice: number; status: string };
  const params = useSearchParams();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [roomId, setRoomId] = useState(() => params.get("roomId") ?? "");
  const [userName, setUserName] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [result, setResult] = useState<BookingResp | null>(null);
  const [error, setError] = useState<string | null>(null);
  

  useEffect(() => {
    fetch(`${API_URL}/api/rooms`).then(r => r.json()).then((data: Room[]) => setRooms(data));
  }, [API_URL]);


  function toIso(value: string) {
    return new Date(value).toISOString();
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);
    const res = await fetch(`${API_URL}/api/bookings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        roomId,
        userName,
        startTime: toIso(startTime),
        endTime: toIso(endTime)
      })
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Error");
    } else {
      setResult(data);
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">Book a Room</h1>
      <div className="rounded-lg border border-zinc-200 bg-white shadow-sm">
        <div className="border-b border-gray-300 px-4 py-3 text-lg font-semibold">Enter details</div>
        <div className="p-4">
          <form className="space-y-4" onSubmit={submit}>
            <select className="px-4 py-2 border border-zinc-300 rounded-md w-fit" value={roomId} onChange={e => setRoomId(e.target.value)} required>
              <option value="">Select room</option>
              {rooms.map(r => (
                <option key={r.id} value={r.id}>{r.name} (₹{r.baseHourlyRate}/hr)</option>
              ))}
            </select>
            <input className="px-4 py-2 border border-zinc-300 rounded-md w-fit ml-4" placeholder="Your name" value={userName} onChange={e => setUserName(e.target.value)} required />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm mb-1">Start</label>
                <input className="px-4 py-2 border border-zinc-300 rounded-md w-fit" type="datetime-local" value={startTime} onChange={e => setStartTime(e.target.value)} required />
              </div>
              <div>
                <label className="block text-sm mb-1">End</label>
                <input className="px-4 py-2 border border-zinc-300 rounded-md w-fit" type="datetime-local" value={endTime} onChange={e => setEndTime(e.target.value)} required />
              </div>
            </div>
            <div className="flex justify-end">
              <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 hover:cursor-pointer">Submit</button>
            </div>
          </form>
        </div>
      </div>
      {error && <div className="text-red-600">{error}</div>}
      {result && (
        <div className="rounded-lg border border-zinc-200 bg-white shadow-sm">
          <div className="border-b px-4 py-3 text-lg font-semibold">Booking Confirmed</div>
          <div className="p-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>Booking ID: {result.bookingId}</div>
              <div>Total Price: ₹{result.totalPrice}</div>
              <div>Status: {result.status}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function BookPage() {
  return (
    <Suspense fallback={<div />}> 
      <BookContent />
    </Suspense>
  );
}