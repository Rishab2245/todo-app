import { useRef, useState } from 'react'
import { formatDate } from '../../../shared/dates.js'
import { formatTimeRange, isDone, PRIORITY_LABELS } from '../lib/format.js'
import { useDeleteTask, useToggleTask } from '../lib/queries.js'
import { CheckIcon, EditIcon, TrashIcon } from './Icons.jsx'
import { useTaskSheets } from './TaskSheets.jsx'

const ACTION_WIDTH = 88
const PRIORITY_COLORS = { low: 'text-muted', medium: 'text-[#8a5a00]', high: 'text-danger' }

// Swipe left (or tap the bin) to uncover Delete, then tap Delete to confirm.
export default function TaskRow({ task, showDate = false }) {
  const { viewTask, editTask } = useTaskSheets()
  const toggle = useToggleTask()
  const remove = useDeleteTask()
  const [open, setOpen] = useState(false)
  const [drag, setDrag] = useState(null) // offset in px while a finger is down
  const gesture = useRef(null)
  const swiped = useRef(false)

  const done = isDone(task)
  const offset = drag ?? (open ? -ACTION_WIDTH : 0)

  function onPointerDown(event) {
    swiped.current = false
    if (event.button !== 0) return
    gesture.current = { x: event.clientX, y: event.clientY, from: offset, active: false }
  }

  function onPointerMove(event) {
    const g = gesture.current
    if (!g) return
    const dx = event.clientX - g.x
    if (!g.active) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(event.clientY - g.y)) return
      g.active = true
      swiped.current = true
      event.currentTarget.setPointerCapture(event.pointerId)
    }
    g.offset = Math.max(-ACTION_WIDTH, Math.min(0, g.from + dx))
    setDrag(g.offset)
  }

  function onPointerEnd() {
    if (gesture.current?.active) setOpen(gesture.current.offset < -ACTION_WIDTH / 2)
    gesture.current = null
    setDrag(null)
  }

  // the click that follows a swipe must not open the task
  function onClickCapture(event) {
    if (!swiped.current) return
    swiped.current = false
    event.preventDefault()
    event.stopPropagation()
  }

  const failed = toggle.error || remove.error

  return (
    <li className="relative overflow-hidden pb-2.5">
      <button
        onClick={() => remove.mutate(task.id)}
        disabled={remove.isPending}
        inert={!open}
        aria-label={`Delete ${task.title}`}
        style={{ width: ACTION_WIDTH }}
        className={`absolute top-0 right-0 bottom-2.5 bg-danger text-sm font-medium text-white -outline-offset-4 focus-visible:outline-white ${offset ? '' : 'invisible'}`}
      >
        {remove.isPending ? 'Deleting' : 'Delete'}
      </button>

      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onClickCapture={onClickCapture}
        style={{ transform: `translateX(${offset}px)` }}
        className={`relative flex touch-pan-y items-start bg-page select-none ${drag === null ? 'transition-transform duration-200' : ''}`}
      >
        <button
          role="checkbox"
          aria-checked={done}
          aria-label={`Mark ${task.title} as completed`}
          onClick={() => toggle.mutate({ id: task.id, status: done ? 'in_progress' : 'completed' })}
          className="-ml-3 shrink-0 p-3 text-brand -outline-offset-4"
        >
          <span className="block size-5 border border-brand bg-white">
            {done && <span className="-m-px block"><CheckIcon /></span>}
          </span>
        </button>

        <div className="flex min-h-13.5 min-w-0 flex-1 items-start border-b border-line">
          <button onClick={() => viewTask(task)} className="min-w-0 flex-1 pt-3 pb-0.75 text-left -outline-offset-2">
            <span className={`block truncate text-sm leading-5.25 font-medium ${done ? 'line-through decoration-1' : ''}`}>{task.title}</span>
            <span className="block truncate text-[11px] leading-4 text-muted">
              {showDate && `${formatDate(task.date, { weekday: 'short', day: 'numeric', month: 'short' })}, `}
              {formatTimeRange(task)}
              {task.priority && (
                <span className={PRIORITY_COLORS[task.priority]}> · {PRIORITY_LABELS[task.priority]} priority</span>
              )}
            </span>
            {failed && (
              <span role="alert" className="block text-[11px] text-danger">
                {failed.message}
              </span>
            )}
          </button>
          <button
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-label={`Show delete for ${task.title}`}
            className="py-1.75 pr-1.5 pl-2 text-faint -outline-offset-2 transition-colors hover:text-danger"
          >
            <TrashIcon />
          </button>
          <button
            onClick={() => editTask(task)}
            aria-label={`Edit ${task.title}`}
            className="py-1.75 pl-1.5 text-faint -outline-offset-2 transition-colors hover:text-brand"
          >
            <EditIcon />
          </button>
        </div>
      </div>
    </li>
  )
}
