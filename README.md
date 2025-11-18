# Workspace Booking App (Simple)

This app lets you book meeting rooms. You can create bookings, cancel them, and see daily analytics.

## How to run
1. Start the database
   - In the project folder: `docker compose up -d`
2. Start the backend
   - `cd backend`
   - `npm install`
   - `npm run prisma:generate`
   - `npm run db:migrate`
   - `npm run db:seed`
   - `npm run dev` (API at `http://localhost:4001`)
3. Start the frontend
   - `cd ../frontend`
   - `npm install`
   - `npm run dev` (open `http://localhost:3000`)

## API quick list
- `GET /api/rooms` → list rooms
- `POST /api/bookings` → create a booking
- `POST /api/bookings/:id/cancel` → cancel a booking (>2 hours before start)
- `GET /api/analytics?from=YYYY-MM-DD&to=YYYY-MM-DD` → daily room hours and revenue

## Dynamic pricing
- Peak hours (Mon–Fri): 10:00–13:00 and 16:00–19:00 IST → 1.5× base rate
- Off‑peak → base rate
- Price is summed over small time slots and then rounded

## Notes
- Timezone is Asia/Kolkata everywhere (pricing and analytics)
- Adjacent bookings (end == start) are allowed; overlaps are not