import Link from "next/link";

export interface RoomCardProps {
  id: number;
  name: string;
  baseHourlyRate: number;
  capacity: number;
};

export default function RoomCard({ id, name, baseHourlyRate, capacity }: RoomCardProps) {
  return (
    <div className="rounded-lg border border-zinc-200 bg-white shadow-sm">
      <div className="border-b border-gray-300 px-4 py-3">
        <div className="text-lg font-semibold">{name}</div>
        <div className="text-sm text-zinc-500">Capacity {capacity}</div>
      </div>
      <div className="p-4">
        <div className="flex items-center justify-between">
          <div className="text-sm text-zinc-600">Rate</div>
          <div className="text-lg font-medium">₹{baseHourlyRate}/hr</div>
        </div>
        <div className="mt-4 flex justify-end">
          <Link href={`/book?roomId=${id}`}>
            <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 hover:cursor-pointer">Book now</button>
          </Link>
        </div>
      </div>
    </div>
  );
}