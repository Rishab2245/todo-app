import { useEffect, useRef, useState } from 'react'
import { formatLongDate, formatTime, PRIORITY_LABELS, today } from '../lib/format.js'
import { useSaveTask } from '../lib/queries.js'
import { CalendarIcon, ChevronIcon, ClockIcon } from './Icons.jsx'
import Sheet from './Sheet.jsx'

const BOX = 'w-full border bg-white px-2.5 text-sm outline-none focus:border-brand'
const border = (error) => (error ? 'border-danger' : 'border-line')

function FieldError({ id, children }) {
  return children ? (
    <p id={id} className="mt-1 text-xs text-danger">
      {children}
    </p>
  ) : null
}

// Native date/time input that shows the design's text until it is focused.
function PickerField({ type, label, value, text, onChange, error, icon, iconRight, required }) {
  const [focused, setFocused] = useState(false)
  const id = `field-${label.toLowerCase()}`
  return (
    <div>
      <div
        className={`relative flex h-10 items-center gap-3 border bg-white px-2.5 text-sm focus-within:border-brand ${border(error)} ${iconRight ? 'flex-row-reverse' : ''}`}
      >
        {icon}
        <div className="relative flex h-full min-w-0 flex-1 items-center">
          {!focused && <span aria-hidden="true" className="truncate">{text}</span>}
        </div>
        <input
          type={type}
          aria-label={label}
          aria-required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? id : undefined}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className={`picker absolute inset-0 h-full w-full appearance-none bg-transparent outline-none ${iconRight ? 'pl-2.5' : 'pl-10'} ${focused ? '' : 'opacity-0'}`}
        />
      </div>
      <FieldError id={id}>{error}</FieldError>
    </div>
  )
}

function validate(form) {
  const errors = {}
  if (!form.title.trim()) errors.title = 'Enter a title'
  if (!form.startTime) errors.startTime = 'Pick a start time'
  if (!form.date) errors.date = 'Pick a date'
  if (form.startTime && form.endTime && form.endTime <= form.startTime) errors.endTime = 'Must be after the start'
  return errors
}

export default function TaskForm({ task, date, onSaved, onClose }) {
  const save = useSaveTask()
  const formRef = useRef(null)
  const [errors, setErrors] = useState({})
  const [attempts, setAttempts] = useState(0)
  const [form, setForm] = useState({
    title: task?.title ?? '',
    description: task?.description ?? '',
    date: task?.date ?? date ?? today(),
    startTime: task?.startTime ?? '',
    endTime: task?.endTime ?? '',
    priority: task?.priority ?? null,
  })

  function set(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  // after a failed submit, move to the first field that needs fixing
  useEffect(() => {
    if (attempts) formRef.current.querySelector('[aria-invalid="true"]')?.focus()
  }, [attempts])

  function submit(event) {
    event.preventDefault()
    const found = validate(form)
    setErrors(found)
    if (Object.keys(found).length) return setAttempts((n) => n + 1)
    save.mutate(
      { ...(task && { id: task.id }), ...form, endTime: form.endTime || null },
      {
        onSuccess: (saved) => {
          onSaved?.(saved)
          onClose()
        },
        onError: (error) => setErrors(error.fields ?? {}),
      },
    )
  }

  return (
    <Sheet title={task ? 'Edit Task' : 'Add New Task'} onClose={onClose}>
      <form ref={formRef} onSubmit={submit} noValidate className="mt-8 space-y-6">
        <div>
          <label htmlFor="title" className="block text-xs leading-4.5 font-medium text-[#717171]">
            Task title
          </label>
          <input
            id="title"
            data-autofocus
            required
            maxLength={120}
            autoComplete="off"
            value={form.title}
            onChange={(event) => set('title', event.target.value)}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? 'title-error' : undefined}
            className={`mt-2 h-10 ${BOX} ${border(errors.title)}`}
          />
          <FieldError id="title-error">{errors.title}</FieldError>
        </div>

        <fieldset>
          <legend className="text-xs leading-4.5 font-medium text-[#717171]">Set Time</legend>
          <div className="mt-2 grid grid-cols-2 gap-7.5">
            <PickerField
              type="time"
              label="Start"
              required
              icon={<ClockIcon />}
              value={form.startTime}
              text={form.startTime ? formatTime(form.startTime) : 'Start'}
              onChange={(value) => set('startTime', value)}
              error={errors.startTime}
            />
            <PickerField
              type="time"
              label="Ends"
              icon={<ClockIcon />}
              value={form.endTime}
              text={form.endTime ? formatTime(form.endTime) : 'Ends'}
              onChange={(value) => set('endTime', value)}
              error={errors.endTime}
            />
          </div>
        </fieldset>

        <div className="grid grid-cols-[1fr_7.25rem] gap-3">
          <fieldset className="min-w-0">
            <legend className="text-xs leading-4.5 font-medium text-[#717171]">Set Date</legend>
            <div className="mt-2">
              <PickerField
                type="date"
                label="Date"
                required
                iconRight
                icon={<CalendarIcon />}
                value={form.date}
                text={form.date ? formatLongDate(form.date) : 'Pick a date'}
                onChange={(value) => set('date', value)}
                error={errors.date}
              />
            </div>
          </fieldset>
          <div>
            <label htmlFor="priority" className="block text-xs leading-4.5 font-medium text-[#717171]">
              Priority
            </label>
            <div className="relative mt-2">
              <select
                id="priority"
                value={form.priority ?? ''}
                onChange={(event) => set('priority', event.target.value || null)}
                className={`h-10 appearance-none ${BOX} ${border()}`}
              >
                <option value="">None</option>
                {Object.entries(PRIORITY_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
              <ChevronIcon className="pointer-events-none absolute top-2.5 right-2" />
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="description" className="block text-xs leading-4.5 font-medium text-[#717171]">
            Description
          </label>
          <textarea
            id="description"
            maxLength={1000}
            placeholder="Add Description"
            value={form.description}
            onChange={(event) => set('description', event.target.value)}
            className={`mt-2 block h-25 resize-none py-2.5 placeholder:text-ink ${BOX} ${border()}`}
          />
        </div>

        {save.error && (
          <p role="alert" className="text-xs text-danger">
            {save.error.message}
          </p>
        )}
        <button
          disabled={save.isPending}
          className="mt-0.5 h-12 w-full bg-brand font-medium text-white transition-colors hover:bg-brand-dark disabled:opacity-60"
        >
          {save.isPending ? 'Saving' : task ? 'Save changes' : 'Create task'}
        </button>
      </form>
    </Sheet>
  )
}
