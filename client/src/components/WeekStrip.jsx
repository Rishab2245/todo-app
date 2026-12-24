import { useRef } from 'react'
import { addDays, daysOfWeek, formatDate, weekStartOf } from '../../../shared/dates.js'
import { today } from '../lib/format.js'
import { ChevronIcon } from './Icons.jsx'

export default function WeekStrip({ selected, onSelect }) {
  const touchStart = useRef(null)
  const current = today()
  const move = (weeks) => onSelect(addDays(selected, weeks * 7))

  function onTouchEnd(event) {
    const dx = event.changedTouches[0].clientX - touchStart.current
    if (Math.abs(dx) > 60) move(dx < 0 ? 1 : -1)
  }

  return (
    <nav
      aria-label="Days"
      className="-mx-1.5 flex items-start justify-between pointer-fine:-mx-4"
      onTouchStart={(event) => (touchStart.current = event.touches[0].clientX)}
      onTouchEnd={onTouchEnd}
    >
      <button onClick={() => move(-1)} aria-label="Previous week" className="hidden px-1 py-4 pointer-fine:block text-muted hover:text-brand">
        <ChevronIcon className="rotate-90" />
      </button>
      {daysOfWeek(weekStartOf(selected)).map((day) => {
        const active = day === selected
        const isToday = day === current
        return (
          <button
            key={day}
            onClick={() => onSelect(day)}
            aria-current={active ? 'date' : undefined}
            aria-label={formatDate(day, { weekday: 'long', day: 'numeric', month: 'long' })}
            className={`relative flex h-15.75 w-9.75 flex-col items-center pt-1 text-center leading-5.5 transition-colors ${active ? 'bg-brand text-white' : isToday ? 'text-brand' : 'text-faint hover:text-brand'}`}
          >
            <span className="block text-[10px]">{formatDate(day, { weekday: 'short' })}</span>
            <span className="block text-sm font-medium">{formatDate(day, { day: '2-digit' })}</span>
            {active && <span className="absolute bottom-1.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-white" />}
          </button>
        )
      })}
      <button onClick={() => move(1)} aria-label="Next week" className="hidden px-1 py-4 pointer-fine:block text-muted hover:text-brand">
        <ChevronIcon className="-rotate-90" />
      </button>
    </nav>
  )
}
