# Architecture (Simple)

## Project layout
- `backend` → API server (Node + TypeScript + Express + Prisma)
- `frontend` → React app (Next.js)

## Backend idea
- Routers: define endpoints (`/api/rooms`, `/api/bookings`, `/api/analytics`)
- Services: hold the logic (pricing, conflicts, cancellation, analytics)
- Prisma: talks to PostgreSQL for saving rooms and bookings

## Database
- Room: `id`, `name`, `baseHourlyRate`, `capacity`
- Booking: `id`, `roomId`, `userName`, `startTime`, `endTime`, `totalPrice`, `status`
- Status: `CONFIRMED` or `CANCELLED`

## Booking rules (short)
- `startTime < endTime` and duration ≤ 12 hours
- No overlap with other `CONFIRMED` bookings
- Dynamic pricing: Mon–Fri peak 10–13 and 16–19 IST is 1.5×, otherwise base
- Cancellation: only if more than 2 hours before start

## Analytics
- Input: `from` and `to` (days in IST)
- Output: for each room → `totalHours` and `totalRevenue` (CONFIRMED only)

## Timezone
- Use Asia/Kolkata for pricing and analytics
- Dates shown in UI also use the same timezone

## Why this design
- Simple to read: small files, clear names
- Easy to change: rules live in services, routes stay thin

## AI note
- Used AI to help with code and wording, but kept things basic