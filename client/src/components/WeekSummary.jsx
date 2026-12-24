import { weekLabel, formatWeekRange } from '../lib/format.js'
import { CompleteBadge, PendingBadge } from './Icons.jsx'

function StatCard({ icon, label, count, caption, className }) {
  return (
    <div className={`flex min-h-24 gap-2.75 px-3.75 pt-4 pb-3 max-[389px]:gap-2 max-[389px]:px-2.5 ${className}`}>
      {icon}
      <div className="min-w-0">
        <p className="text-xs leading-7 max-[349px]:leading-4">{label}</p>
        <p className="mt-0.75 flex items-baseline gap-1.5 whitespace-nowrap">
          <span className="text-[22px] leading-8.25 font-semibold">{count}</span>
          <span className="truncate text-[10px] text-muted">{caption}</span>
        </p>
      </div>
    </div>
  )
}

export default function WeekSummary({ week, loading }) {
  const label = weekLabel(week.weekStart)
  const caption = label?.replace('week', 'Week') ?? formatWeekRange(week.weekStart)
  const total = week.open + week.completed
  const percent = total ? Math.round((week.completed / total) * 100) : 0
  const show = (n) => (loading ? '–' : String(n).padStart(2, '0'))

  return (
    <>
      <section aria-label="Week summary" className="mt-7.5 grid grid-cols-2 gap-4.25">
        <StatCard icon={<CompleteBadge />} label="Task Complete" count={show(week.completed)} caption={caption} className="bg-done" />
        <StatCard icon={<PendingBadge />} label="Task Pending" count={show(week.open)} caption={caption} className="bg-pending" />
      </section>
      <section className="mt-7.5">
        <h2 className="text-lg leading-6.75 font-semibold text-black">Weekly Progress</h2>
        <div
          role="progressbar"
          aria-label="Weekly progress"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          className="mt-3.5 h-6 bg-track"
        >
          <div style={{ width: `${percent}%` }} className="h-full bg-brand-dark transition-[width] duration-300" />
        </div>
      </section>
    </>
  )
}
