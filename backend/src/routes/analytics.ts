import { Router, Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { differenceInMinutes } from "date-fns";
import { computePriceForRange, istRangeUtc } from "../services/pricing.js";

const router = Router();

router.get("/", async (req: Request, res: Response) => {
  const from = req.query.from as string;
  const to = req.query.to as string;
  if (!from || !to) {
    return res.status(400).json({ error: "from and to are required" });
  }

  const { rangeStartUtc, rangeEndUtc } = istRangeUtc(from, to);

  const bookings = await prisma.booking.findMany({
    where: {
      status: "CONFIRMED",
      startTime: { lt: rangeEndUtc },
      endTime: { gt: rangeStartUtc }
    },
    include: { room: true }
  });

  const map = new Map<number, { roomName: string; totalMinutes: number; totalRevenue: number }>();

  for (const b of bookings) {
    const s = b.startTime < rangeStartUtc ? rangeStartUtc : b.startTime;
    const e = b.endTime > rangeEndUtc ? rangeEndUtc : b.endTime;
    const price = computePriceForRange(b.room.baseHourlyRate, b.startTime, b.endTime, rangeStartUtc, rangeEndUtc);
    const minutes = Math.max(0, differenceInMinutes(e, s));
    const prev = map.get(b.roomId);
    if (!prev) {
      map.set(b.roomId, { roomName: b.room.name, totalMinutes: minutes, totalRevenue: price });
    } else {
      prev.totalMinutes += minutes;
      prev.totalRevenue += price;
    }
  }

  const result = Array.from(map.entries()).map(([roomId, v]) => ({
    roomId: String(roomId),
    roomName: v.roomName,
    totalHours: Math.round((v.totalMinutes / 60) * 10) / 10,
    totalRevenue: Math.round(v.totalRevenue)
  }));

  res.json(result);
});

export default router;