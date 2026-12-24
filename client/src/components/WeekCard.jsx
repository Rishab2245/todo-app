import { formatDate } from '../../../shared/dates.js'
import { formatWeekRange, today, weekLabel } from '../lib/format.js'
import { useWeekTasks } from '../lib/queries.js'
import { ChevronIcon } from './Icons.jsx'
import { ErrorMessage, LoadingRows } from './Status.jsx'
import TaskRow from './TaskRow.jsx'

function DayGroups({ tasks }) {
  const days = new Map()
  for (const task of tasks) days.set(task.date, [...(days.get(task.date) ?? []), task])

  return [...days].map(([date, items]) => (
    <section key={date} className="pt-4">
      <h4 className="text-xs font-medium text-muted">
        {date === today() ? 'Today' : formatDate(date, { weekday: 'long', day: 'numeric', month: 'short' })}
      </h4>
      <ul>
        {items.map((task) => (
          <TaskRow key={task.id} task={task} />
        ))}
      </ul>
    </section>
  ))
}

export default function WeekCard({ week, expanded, onToggle }) {
  const { data: tasks, error, isPending, refetch } = useWeekTasks(week.weekStart, expanded)
  const label = weekLabel(week.weekStart)
  const range = formatWeekRange(week.weekStart)
  const panelId = `week-${week.weekStart}`

  return (
    <li id={`card-${week.weekStart}`} className="scroll-mt-4 border border-line">
      <h3>
        <button
          onClick={onToggle}
          aria-expanded={expanded}
          aria-controls={panelId}
          className={`flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors ${expanded ? 'bg-done' : 'bg-white hover:bg-done'}`}
        >
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium">{label ?? range}</span>
            {label && <span className="block text-[11px] text-muted">{range}</span>}
          </span>
          <span className="shrink-0 text-right text-xs leading-4.5">
            <span className="block text-danger">{week.open} open</span>
            <span className="block text-brand-dark">{week.completed} completed</span>
          </span>
          <ChevronIcon className={`shrink-0 transition-transform ${expanded ? 'rotate-180' : ''}`} />
        </button>
      </h3>
      {expanded && (
        <div id={panelId} className="px-4 pb-4">
          {error ? (
            <ErrorMessage error={error} onRetry={refetch} />
          ) : isPending ? (
            <LoadingRows />
          ) : tasks.length ? (
            <DayGroups tasks={tasks} />
          ) : (
            <p className="pt-4 text-sm text-muted">No tasks planned for this week.</p>
          )}
        </div>
      )}
    </li>
  )
}
