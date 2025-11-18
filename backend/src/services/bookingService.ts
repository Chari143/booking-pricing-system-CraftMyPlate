import { prisma } from "../lib/prisma.js";
import { z } from "zod";
import { computePrice, formatIstTime } from "./pricing.js";
import { differenceInMilliseconds, isBefore } from "date-fns";

const createSchema = z.object({
  roomId: z.union([z.number().int(), z.string().regex(/^\d+$/)]),
  userName: z.string().min(1),
  startTime: z.string(),
  endTime: z.string()
});

function parseDate(s: string) {
  return new Date(s);
}

export async function createBooking(body: unknown) {
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return { status: 400, body: { error: "Invalid request" } };
  }
  const roomId = typeof parsed.data.roomId === "string" ? parseInt(parsed.data.roomId, 10) : parsed.data.roomId;
  const userName = parsed.data.userName.trim();
  const start = parseDate(parsed.data.startTime);
  const end = parseDate(parsed.data.endTime);

  if (!(isBefore(start, end))) {
    return { status: 400, body: { error: "startTime must be before endTime" } };
  }
  const durationMs = differenceInMilliseconds(end, start);
  if (durationMs > 12 * 60 * 60 * 1000) {
    return { status: 400, body: { error: "Duration cannot exceed 12 hours" } };
  }

  const conflict = await prisma.booking.findFirst({
    where: {
      roomId,
      status: "CONFIRMED",
      startTime: { lt: end },
      endTime: { gt: start }
    },
    orderBy: { startTime: "asc" }
  });
  if (conflict) {
    const overlapStart = start > conflict.startTime ? start : conflict.startTime;
    const overlapEnd = end < conflict.endTime ? end : conflict.endTime;
    const msg = `Room already booked from ${formatIstTime(overlapStart)} to ${formatIstTime(overlapEnd)}`;
    return { status: 409, body: { error: msg } };
  }

  const room = await prisma.room.findUnique({ where: { id: roomId } });
  if (!room) {
    return { status: 404, body: { error: "Room not found" } };
  }

  const totalPrice = computePrice(room.baseHourlyRate, start, end);

  const booking = await prisma.booking.create({
    data: {
      roomId,
      userName,
      startTime: start,
      endTime: end,
      totalPrice,
      status: "CONFIRMED"
    }
  });

  return { status: 201, body: { bookingId: booking.id, roomId: String(roomId), userName, totalPrice, status: booking.status } };
}

export async function cancelBooking(id: string) {
  const booking = await prisma.booking.findUnique({ where: { id } });
  if (!booking) {
    return { status: 404, body: { error: "Booking not found" } };
  }
  if (booking.status === "CANCELLED") {
    return { status: 400, body: { error: "Booking already cancelled" } };
    }
  const now = new Date();
  const msDiff = booking.startTime.getTime() - now.getTime();
  if (msDiff <= 2 * 60 * 60 * 1000) {
    return { status: 400, body: { error: "Cancellation allowed only if more than 2 hours before startTime" } };
  }
  const updated = await prisma.booking.update({ where: { id }, data: { status: "CANCELLED" } });
  return { status: 200, body: { bookingId: updated.id, status: updated.status } };
}