import { addMinutes, differenceInMinutes, isBefore, isEqual, min, max } from "date-fns";

const IST_OFFSET_MINUTES = 330;
const IST_OFFSET_MS = IST_OFFSET_MINUTES * 60 * 1000;

function isPeakAtIst(utcInstant: Date) {
  const ist = new Date(utcInstant.getTime() + IST_OFFSET_MS);
  const day = ist.getUTCDay();
  if (day === 0 || day === 6) return false;
  const h = ist.getUTCHours();
  return (h >= 10 && h < 13) || (h >= 16 && h < 19);
}

export function computePrice(baseHourlyRate: number, startUtc: Date, endUtc: Date) {
  let cursor = new Date(startUtc);
  let total = 0;
  while (isBefore(cursor, endUtc)) {
    const next = addMinutes(cursor, 30);
    const slotEnd = isBefore(next, endUtc) ? next : endUtc;
    const minutes = differenceInMinutes(slotEnd, cursor);
    const multiplier = isPeakAtIst(cursor) ? 1.5 : 1;
    total += (baseHourlyRate * multiplier) * (minutes / 60);
    cursor = slotEnd;
  }
  return Math.round(total);
}

export function computePriceForRange(baseHourlyRate: number, bookingStartUtc: Date, bookingEndUtc: Date, rangeStartUtc: Date, rangeEndUtc: Date) {
  const start = max([bookingStartUtc, rangeStartUtc]);
  const end = min([bookingEndUtc, rangeEndUtc]);
  if (isEqual(start, end) || isBefore(end, start)) return 0;
  return computePrice(baseHourlyRate, start, end);
}

export function formatIstTime(dateUtc: Date) {
  const s = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" }).format(dateUtc);
  return s.replace(" am", " AM").replace(" pm", " PM");
}

export function istRangeUtc(fromYmd: string, toYmd: string) {
  const [fy, fm, fd] = fromYmd.split("-").map(n => parseInt(n, 10));
  const [ty, tm, td] = toYmd.split("-").map(n => parseInt(n, 10));
  const startMs = Date.UTC(fy, fm - 1, fd, -5, -30, 0, 0);
  const endMs = Date.UTC(ty, tm - 1, td, 18, 29, 59, 999);
  return { rangeStartUtc: new Date(startMs), rangeEndUtc: new Date(endMs) };
}

export const TIMEZONE = "Asia/Kolkata";