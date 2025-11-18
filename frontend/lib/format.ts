export function formatIst(input: string | number | Date) {
  const d = typeof input === "string" || typeof input === "number" ? new Date(input) : input;
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  }).format(d);
}