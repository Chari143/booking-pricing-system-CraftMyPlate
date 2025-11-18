import { Router, Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { z } from "zod";

const router = Router();

router.get("/", async (req: Request, res: Response) => {
  const rooms = await prisma.room.findMany({ orderBy: { id: "asc" } });
  res.json(rooms);
});

router.post("/", async (req: Request, res: Response) => {
  const schema = z.object({
    id: z.number().int().positive(),
    name: z.string().min(1),
    baseHourlyRate: z.number().int().positive(),
    capacity: z.number().int().positive()
  });
  const parse = schema.safeParse(req.body);
  if (!parse.success) {
    return res.status(400).json({ error: "Invalid room data" });
  }
  const room = await prisma.room.create({ data: parse.data });
  res.status(201).json(room);
});

export default router;