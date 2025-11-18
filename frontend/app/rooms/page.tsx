import RoomCard from "../../components/RoomCard";
type Room = { id: number; name: string; baseHourlyRate: number; capacity: number };

export default async function RoomsPage() {
  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4001";
  const res = await fetch(`${API_URL}/api/rooms`, { cache: "no-store" });
  const rooms: Room[] = await res.json();
  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <h1 className="text-3xl font-semibold">Rooms</h1>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {rooms.map((r) => (
          <RoomCard key={r.id} id={r.id} name={r.name} baseHourlyRate={r.baseHourlyRate} capacity={r.capacity} />
        ))}
      </div>
    </div>
  );
}