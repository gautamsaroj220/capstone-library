// Date helpers. Due dates are stored as midnight UTC, so they are read in UTC.

const pad = (n) => String(n).padStart(2, "0");

// Local date N days from today as YYYY-MM-DD (for the date input)
export function dateInDays(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// "2026-12-20T00:00:00.000Z" -> "Dec 20, 2026"
export function formatDueDate(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString(undefined, {
    timeZone: "UTC",
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function isOverdue(iso) {
  return Boolean(iso) && iso.slice(0, 10) < dateInDays(0);
}
