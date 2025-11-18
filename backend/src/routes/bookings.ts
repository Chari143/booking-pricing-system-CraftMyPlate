import { Router, Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { createBooking, cancelBooking } from "../services/bookingService.js";

const router = Router();

router.get("/", async (req: Request, res: Response) => {
  const list = await prisma.booking.findMany({ include: { room: true }, orderBy: { startTime: "asc" } });
  res.json(list);
});

router.post("/", async (req: Request, res: Response) => {
  const result = await createBooking(req.body);
  res.status(result.status).json(result.body);
});

router.post("/:id/cancel", async (req: Request, res: Response) => {
  const result = await cancelBooking(req.params.id);
  res.status(result.status).json(result.body);
});

export default router;