"use client";
import { useState,useEffect } from "react";
import { formatIst } from "../../lib/format";


type Room = { id: number; name: string };
type Booking = { id: string; room: Room; userName: string; startTime: string; endTime: string; totalPrice: number; status: string };

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4001";

export default function BookingsTable({ bookings }: { bookings: Booking[] }) {
  const [rows, setRows] = useState<Booking[]>(bookings);
  const [error, setError] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [stage, setStage] = useState<Record<string, string>>({});

  function computeStage(b: Booking, nowMs: number) {
    if (b.status === "CANCELLED") return "CANCELLED";
    const s = new Date(b.startTime).getTime();
    const e = new Date(b.endTime).getTime();
    if (nowMs < s) return "UPCOMING";
    if (nowMs >= s && nowMs < e) return "IN_PROGRESS";
    return "FINISHED";
  }

  useEffect(() => {
    const run = () => {
      const now = Date.now();
      const map: Record<string, string> = {};
      for (const b of rows) map[b.id] = computeStage(b, now);
      setStage(map);
    };
    run();
    const t = setInterval(run, 30000);
    return () => clearInterval(t);
  }, [rows]);

  async function cancel(id: string) {
    setError(null);
    setLoadingId(id);
    const res = await fetch(`${API_URL}/api/bookings/${id}/cancel`, { method: "POST" });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Error");
    } else {
      setRows(prev => prev.map(r => (r.id === id ? { ...r, status: "CANCELLED" } : r)));
    }
    setLoadingId(null);
  }

  return (
    <div className="space-y-2">
      {error && <div className="text-red-600">{error}</div>}
      <div className="font-medium">Bookings</div>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left">
            <th className="py-2">Room</th>
            <th>User</th>
            <th>Start</th>
            <th>End</th>
            <th>Price</th>
            <th>Stage</th>
            <th>Status</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {rows.map(b => (
            <tr key={b.id} className="border-t border-gray-300">
              <td className="py-2">{b.room.name}</td>
              <td>{b.userName}</td>
              <td>{formatIst(b.startTime)}</td>
              <td>{formatIst(b.endTime)}</td>
              <td>₹{b.totalPrice}</td>
              <td>
                <span
                  className={
                    stage[b.id] === "IN_PROGRESS"
                      ? "inline-flex items-center rounded-md bg-blue-100 text-blue-700 px-2 py-1 text-xs font-medium"
                      : stage[b.id] === "UPCOMING"
                      ? "inline-flex items-center rounded-md bg-gray-100 text-gray-700 px-2 py-1 text-xs font-medium"
                      : stage[b.id] === "FINISHED"
                      ? "inline-flex items-center rounded-md bg-zinc-100 text-zinc-700 px-2 py-1 text-xs font-medium"
                      : "inline-flex items-center rounded-md bg-gray-100 text-gray-700 px-2 py-1 text-xs font-medium"
                  }
                >
                  {stage[b.id] ?? ""}
                </span>
              </td>
              <td>
                <span
                  className={
                    b.status === "CONFIRMED"
                      ? "inline-flex items-center rounded-md bg-green-100 text-green-700 px-2 py-1 text-xs font-medium"
                      : "inline-flex items-center rounded-md bg-gray-100 text-gray-700 px-2 py-1 text-xs font-medium"
                  }
                >
                  {b.status}
                </span>
              </td>
              <td>
                {b.status === "CONFIRMED" && (
                  <button
                    className="px-3 py-1 rounded-md border border-zinc-300 bg-gray-100 text-zinc-800 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    onClick={() => cancel(b.id)}
                    disabled={loadingId === b.id}
                  >
                    {loadingId === b.id ? "Cancelling..." : "Cancel"}
                  </button>
                )}
              </td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr className="border-t border-gray-300">
              <td className="py-4 text-center text-zinc-500" colSpan={7}>No bookings</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}