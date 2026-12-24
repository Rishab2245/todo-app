import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { formatDate, weekStartOf } from '../../../shared/dates.js'
import { PlusIcon, SearchIcon } from '../components/Icons.jsx'
import { ErrorMessage, LoadingRows } from '../components/Status.jsx'
import TaskRow from '../components/TaskRow.jsx'
import { useTaskSheets } from '../components/TaskSheets.jsx'
import WeekCard from '../components/WeekCard.jsx'
import WeekStrip from '../components/WeekStrip.jsx'
import WeekSummary from '../components/WeekSummary.jsx'
import { today } from '../lib/format.js'
import { useWeeks, useWeekTasks } from '../lib/queries.js'
import { hasOnboarded } from '../lib/storage.js'

const DAY_LIMIT = 4

// This week and later first, then past weeks with the most recent on top.
// The current and selected weeks are always listed, even with no tasks.
function orderWeeks(weeks, selectedWeek) {
  const current = weekStartOf(today())
  const byStart = new Map([current, selectedWeek].map((weekStart) => [weekStart, { weekStart, open: 0, completed: 0 }]))
  weeks.forEach((week) => byStart.set(week.weekStart, week))
  const all = [...byStart.values()].sort((a, b) => a.weekStart.localeCompare(b.weekStart))
  return [...all.filter((w) => w.weekStart >= current), ...all.filter((w) => w.weekStart < current).reverse()]
}

export default function Home() {
  const { addTask } = useTaskSheets()
  const [selectedDay, setSelectedDay] = useState(today)
  const [expandedWeek, setExpandedWeek] = useState(null)
  const selectedWeek = weekStartOf(selectedDay)

  const weeksQuery = useWeeks()
  const tasksQuery = useWeekTasks(selectedWeek)

  if (!hasOnboarded()) return <Navigate to="/welcome" replace />

  const weeks = orderWeeks(weeksQuery.data ?? [], selectedWeek)
  const summary = weeks.find((week) => week.weekStart === selectedWeek)
  const dayTasks = tasksQuery.data?.filter((task) => task.date === selectedDay) ?? []
  const isToday = selectedDay === today()

  // Opening a week also moves the calendar there, so "Add" creates the task in that week
  function toggleWeek(weekStart) {
    if (expandedWeek === weekStart) return setExpandedWeek(null)
    setExpandedWeek(weekStart)
    if (weekStart !== selectedWeek) setSelectedDay(weekStart === weekStartOf(today()) ? today() : weekStart)
  }

  function viewAll() {
    setExpandedWeek(selectedWeek)
    requestAnimationFrame(() =>
      document.getElementById(`card-${selectedWeek}`)?.scrollIntoView({ block: 'start', behavior: 'smooth' }),
    )
  }

  return (
    <div className="mx-auto max-w-md px-6 pt-9 pb-32 lg:max-w-5xl lg:pt-12">
      <h1 className="sr-only">My tasks</h1>
      <Link
        to="/search"
        className="flex h-11.75 items-center justify-between rounded-sm border border-[#e6e6e6] bg-white pr-3.5 pl-5 text-xs font-light text-black/60 hover:border-brand"
      >
        Search for a task
        <span className="text-ink">
          <SearchIcon />
        </span>
      </Link>

      <main className="mt-3 gap-16 lg:mt-8 lg:grid lg:grid-cols-2 lg:items-start">
        <div>
          <WeekStrip selected={selectedDay} onSelect={setSelectedDay} />
          <WeekSummary week={summary} loading={!weeksQuery.data} />

          <section className="mt-7.5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg leading-6.75 font-semibold">
                {isToday ? 'Tasks Today' : `Tasks ${formatDate(selectedDay, { weekday: 'short', day: 'numeric', month: 'short' })}`}
              </h2>
              <button onClick={viewAll} className="-my-2 pt-2.5 pb-1.5 text-sm font-medium text-brand">
                View All
              </button>
            </div>
            {tasksQuery.error ? (
              <ErrorMessage error={tasksQuery.error} onRetry={tasksQuery.refetch} />
            ) : tasksQuery.isPending ? (
              <LoadingRows />
            ) : dayTasks.length ? (
              <>
                <ul>
                  {dayTasks.slice(0, DAY_LIMIT).map((task) => (
                    <TaskRow key={task.id} task={task} />
                  ))}
                </ul>
                {dayTasks.length > DAY_LIMIT && (
                  <button onClick={viewAll} className="py-3 text-xs text-muted">
                    {dayTasks.length - DAY_LIMIT} more in the week below
                  </button>
                )}
              </>
            ) : (
              <p className="py-3 text-sm text-muted">Nothing planned. Tap + to add a task.</p>
            )}
          </section>
        </div>

        <section className="mt-9 lg:mt-0">
          <h2 className="mb-4 text-lg leading-6.75 font-semibold">Weeks</h2>
          {weeksQuery.error ? (
            <ErrorMessage error={weeksQuery.error} onRetry={weeksQuery.refetch} />
          ) : (
            <ul className="space-y-3">
              {weeks.map((week) => (
                <WeekCard
                  key={week.weekStart}
                  week={week}
                  expanded={expandedWeek === week.weekStart}
                  onToggle={() => toggleWeek(week.weekStart)}
                />
              ))}
            </ul>
          )}
        </section>
      </main>

      <button
        onClick={() => addTask(selectedDay, (task) => setSelectedDay(task.date))}
        aria-label="Add task"
        className="fixed bottom-[max(1.75rem,env(safe-area-inset-bottom))] left-1/2 z-10 grid size-19 -translate-x-1/2 place-items-center rounded-full bg-brand text-white transition-colors hover:bg-brand-dark"
      >
        <PlusIcon />
      </button>
    </div>
  )
}
