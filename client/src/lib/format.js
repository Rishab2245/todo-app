import { addDays, formatDate, weekStartOf } from '../../../shared/dates.js'

export function today() {
  const now = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

export function formatTime(time) {
  const [hours, minutes] = time.split(':').map(Number)
  return `${hours % 12 || 12}:${String(minutes).padStart(2, '0')} ${hours < 12 ? 'AM' : 'PM'}`
}

export const formatTimeRange = (task) =>
  task.endTime ? `${formatTime(task.startTime)} – ${formatTime(task.endTime)}` : formatTime(task.startTime)

// "Friday 14, January", as written in the design
export const formatLongDate = (iso) =>
  `${formatDate(iso, { weekday: 'long' })} ${formatDate(iso, { day: 'numeric' })}, ${formatDate(iso, { month: 'long' })}`

export function formatWeekRange(weekStart) {
  const end = addDays(weekStart, 6)
  const sameMonth = weekStart.slice(0, 7) === end.slice(0, 7)
  const from = formatDate(weekStart, sameMonth ? { day: 'numeric' } : { day: 'numeric', month: 'short' })
  const thisYear = end.slice(0, 4) === today().slice(0, 4)
  return `${from} – ${formatDate(end, { day: 'numeric', month: 'short', ...(!thisYear && { year: 'numeric' }) })}`
}

export function weekLabel(weekStart) {
  const current = weekStartOf(today())
  if (weekStart === current) return 'This week'
  if (weekStart === addDays(current, 7)) return 'Next week'
  if (weekStart === addDays(current, -7)) return 'Last week'
  return null
}

export const isDone = (task) => task.status === 'completed'
export const PRIORITY_LABELS = { low: 'Low', medium: 'Medium', high: 'High' }
