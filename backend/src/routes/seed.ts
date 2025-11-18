import { Router, Request, Response } from "express";
import { prisma } from "../lib/prisma.js";

const router = Router();

router.post("/", async (req: Request, res: Response) => {
  if (process.env.ALLOW_SEED !== "true") {
    return res.status(403).json({ error: "Seeding disabled" });
  }
  const rooms = [
    { id: 101, name: "Cabin 1", baseHourlyRate: 300, capacity: 4 },
    { id: 102, name: "Cabin 2", baseHourlyRate: 350, capacity: 6 },
    { id: 103, name: "Board Room", baseHourlyRate: 500, capacity: 10 }
  ];
  for (const r of rooms) {
    await prisma.room.upsert({ where: { id: r.id }, update: r, create: r });
  }
  res.json({ ok: true, seeded: rooms.length });
});

export default router;