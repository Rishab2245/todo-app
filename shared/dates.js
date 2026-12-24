// Calendar helpers shared by the API and the client.
// Dates travel as plain "YYYY-MM-DD" strings, so a task planned for the 14th
// stays on the 14th whatever timezone the server or the browser is in.

const DAY_MS = 24 * 60 * 60 * 1000

const toUtc = (iso) => new Date(`${iso}T00:00:00Z`)
const toIso = (date) => date.toISOString().slice(0, 10)

export function isValidDate(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false
  const date = toUtc(iso)
  // catches things like 2026-02-30, which JS would roll over to March
  return !Number.isNaN(date.getTime()) && toIso(date) === iso
}

export const addDays = (iso, days) => toIso(new Date(toUtc(iso).getTime() + days * DAY_MS))

// Weeks run Monday to Sunday. getUTCDay() is 0 for Sunday, so shift it.
export const weekStartOf = (iso) => addDays(iso, -((toUtc(iso).getUTCDay() + 6) % 7))

export const daysOfWeek = (weekStart) => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

export const formatDate = (iso, options) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...options }).format(toUtc(iso))
