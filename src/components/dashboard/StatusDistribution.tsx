import { Link } from 'react-router-dom'
import { INTERNSHIP_STATUSES, STATUS_LABELS } from '../../lib/constants'
import type { InternshipStatus } from '../../types/internship'
import { StatusBadge } from '../ui/StatusBadge'

interface StatusDistributionProps {
  total: number
  statusCounts: Record<InternshipStatus, number>
}

const BAR_COLORS: Record<InternshipStatus, string> = {
  saved: 'bg-slate-400',
  applied: 'bg-sky-500',
  assessment: 'bg-amber-500',
  interview: 'bg-teal-600',
  offer: 'bg-emerald-600',
  rejected: 'bg-rose-500',
  withdrawn: 'bg-zinc-400',
}

export function StatusDistribution({
  total,
  statusCounts,
}: StatusDistributionProps) {
  return (
    <section className="rounded-[14px] border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">
          Pipeline Breakdown
        </h2>
        <span className="text-xs text-[var(--text-secondary)]">
          {total} {total === 1 ? 'record' : 'records'}
        </span>
      </div>

      {/* Segmented progress bar */}
      <div
        className="mt-4 flex h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]"
        aria-label="Status distribution bar"
      >
        {total > 0 &&
          INTERNSHIP_STATUSES.map((status) => {
            const count = statusCounts[status] ?? 0
            if (count === 0) return null
            const pct = (count / total) * 100
            return (
              <div
                key={status}
                style={{ width: `${pct}%` }}
                className={`${BAR_COLORS[status]} transition-all duration-150`}
                title={`${STATUS_LABELS[status]}: ${count}`}
              />
            )
          })}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
        {INTERNSHIP_STATUSES.map((status) => {
          const count = statusCounts[status] ?? 0
          return (
            <Link
              key={status}
              to={`/internships?status=${status}`}
              className="flex items-center justify-between rounded-[9px] border border-[var(--border-color)] px-3 py-2 transition-colors duration-150 hover:bg-[var(--bg-subtle)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            >
              <StatusBadge status={status} />
              <span className="text-sm font-semibold text-[var(--text-primary)]">
                {count}
              </span>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
