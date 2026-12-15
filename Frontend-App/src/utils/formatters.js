// Shared currency/date formatting used by pages and reusable UI components.
export const money = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);

export function dateKey(value) {
  if (typeof value !== "string") return null;

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const date = new Date(`${value}T12:00:00Z`);
    return date.toISOString().slice(0, 10) === value ? value : null;
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? null
    : date.toISOString().slice(0, 10);
}

function displayDate(value, options) {
  const key = dateKey(value);
  if (!key) return "Date unavailable";

  return new Intl.DateTimeFormat("en-US", options).format(
    new Date(`${key}T12:00:00`),
  );
}

export const shortDate = (value) =>
  displayDate(value, { month: "short", day: "numeric" });

export const longDate = (value) =>
  displayDate(value, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

export function timeLabel(value) {
  if (typeof value !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) {
    return "";
  }

  const [hours, minutes] = value.split(":").map(Number);
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${
    hours < 12 ? "AM" : "PM"
  }`;
}
