"use client";
import { useState } from "react";
 

type AnalyticsRow = { roomId: string; roomName: string; totalHours: number; totalRevenue: number };
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4001";

export default function AnalyticsPanel() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [analytics, setAnalytics] = useState<AnalyticsRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function fetchAnalytics() {
    setError(null);
    const res = await fetch(`${API_URL}/api/analytics?from=${from}&to=${to}`, { cache: "no-store" });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Error");
    } else {
      setAnalytics(data as AnalyticsRow[]);
    }
  }

  return (
    <div className="rounded-lg border border-zinc-200 bg-white shadow-sm p-4">
      <div className="text-lg font-semibold mb-2">Analytics</div>
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <input className="px-4 py-2 border border-zinc-300 rounded-md w-fit" type="date" value={from} onChange={e => setFrom(e.target.value)} />
          <input className="px-4 py-2 border border-zinc-300 rounded-md w-fit" type="date" value={to} onChange={e => setTo(e.target.value)} />
          <button className="px-4 py-2 bg-black text-white rounded-md w-fit" onClick={fetchAnalytics}>Fetch</button>
        </div>
        {error && <div className="text-red-600">{error}</div>}
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left">
              <th className="py-2">Room</th>
              <th>Hours</th>
              <th>Revenue</th>
            </tr>
          </thead>
          <tbody>
            {analytics.map(a => (
              <tr key={a.roomId} className="border-t border-gray-300">
                <td className="py-2">{a.roomName}</td>
                <td>{a.totalHours}</td>
                <td>₹{a.totalRevenue}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}