import { formatLongDate, formatTimeRange, isDone, PRIORITY_LABELS } from '../lib/format.js'
import { useDeleteTask, useSaveTask } from '../lib/queries.js'
import Sheet from './Sheet.jsx'

function Detail({ label, children }) {
  return (
    <div>
      <dt className="text-xs font-medium text-[#717171]">{label}</dt>
      <dd className="mt-1 text-sm break-words whitespace-pre-wrap">{children}</dd>
    </div>
  )
}

export default function TaskDetails({ task, onEdit, onClose }) {
  const save = useSaveTask()
  const remove = useDeleteTask()
  const busy = save.isPending || remove.isPending
  const error = save.error || remove.error
  const done = isDone(task)

  const toggleStatus = () =>
    save.mutate({ id: task.id, status: done ? 'in_progress' : 'completed' }, { onSuccess: onClose })

  return (
    <Sheet title="Task details" onClose={onClose}>
      <h3 className={`mt-6 text-base font-semibold break-words ${done ? 'line-through' : ''}`}>{task.title}</h3>
      <dl className="mt-5 grid grid-cols-2 gap-5">
        <Detail label="Date">{formatLongDate(task.date)}</Detail>
        <Detail label="Time">{formatTimeRange(task)}</Detail>
        <Detail label="Priority">{task.priority ? PRIORITY_LABELS[task.priority] : 'Not set'}</Detail>
        <Detail label="Status">{done ? 'Completed' : 'In progress'}</Detail>
        <div className="col-span-2">
          <Detail label="Description">{task.description || 'No description'}</Detail>
        </div>
      </dl>

      {error && (
        <p role="alert" className="mt-4 text-xs text-danger">
          {error.message}
        </p>
      )}
      <button
        onClick={toggleStatus}
        disabled={busy}
        className="mt-7 h-12 w-full bg-brand font-medium text-white transition-colors hover:bg-brand-dark disabled:opacity-60"
      >
        {done ? 'Mark as in progress' : 'Mark as completed'}
      </button>
      <div className="mt-3 grid grid-cols-2 gap-3 text-sm font-medium">
        <button onClick={() => onEdit(task)} disabled={busy} className="h-11 border border-line hover:border-brand">
          Edit
        </button>
        <button
          onClick={() => remove.mutate(task.id, { onSuccess: onClose })}
          disabled={busy}
          className="h-11 border border-line text-danger hover:border-danger"
        >
          Delete
        </button>
      </div>
    </Sheet>
  )
}
