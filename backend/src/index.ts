import express from "express";
import cors from "cors";
import roomsRouter from "./routes/rooms.js";
import bookingsRouter from "./routes/bookings.js";
import analyticsRouter from "./routes/analytics.js";
import seedRouter from "./routes/seed.js";

const app = express();

app.use(cors());
app.use(express.json());
const port = process.env.PORT ? Number(process.env.PORT) : 4000;

app.use("/api/rooms", roomsRouter);
app.use("/api/bookings", bookingsRouter);
app.use("/api/analytics", analyticsRouter);
app.use("/api/seed", seedRouter);

app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});
export default app;