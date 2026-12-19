import { Link } from 'react-router-dom'
import { CalendarClock, ChevronRight } from 'lucide-react'
import {
  formatDate,
  formatRelativeDeadline,
  getDeadlineDiffDays,
} from '../../lib/formatters'
import type { Internship } from '../../types/internship'
import { StatusBadge } from '../ui/StatusBadge'

interface DeadlineListProps {
  records: Internship[]
}

export function DeadlineList({ records }: DeadlineListProps) {
  return (
    <section className="rounded-[14px] border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CalendarClock
            className="h-4 w-4 text-[var(--accent)]"
            aria-hidden="true"
          />
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Upcoming Deadlines
          </h2>
        </div>
        <Link
          to="/internships?sortBy=deadline&order=asc"
          className="text-xs font-medium text-[var(--accent)] hover:underline"
        >
          View all
        </Link>
      </div>

      {records.length === 0 ? (
        <p className="mt-4 text-sm text-[var(--text-secondary)]">
          No active deadlines set. Add a deadline on any saved or applied
          internship to track it here.
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-[var(--border-color)]">
          {records.map((item) => {
            const diff = getDeadlineDiffDays(item.deadline)
            const rel = formatRelativeDeadline(item.deadline)
            const urgent = diff !== null && diff <= 3
            return (
              <li key={item.id} className="py-2.5 first:pt-0 last:pb-0">
                <Link
                  to={`/internships/${item.id}`}
                  className="group flex items-center justify-between gap-3 rounded-lg px-1.5 py-1 transition-colors hover:bg-[var(--bg-subtle)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[var(--text-primary)] group-hover:text-[var(--accent)]">
                      {item.companyName}
                    </p>
                    <p className="truncate text-xs text-[var(--text-secondary)]">
                      {item.roleTitle}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2.5 text-right">
                    <StatusBadge status={item.status} />
                    <div>
                      <p className="text-xs font-medium text-[var(--text-primary)]">
                        {formatDate(item.deadline)}
                      </p>
                      {rel && (
                        <p
                          className={`text-[11px] font-medium ${
                            urgent
                              ? 'text-rose-600 dark:text-rose-400'
                              : 'text-[var(--text-secondary)]'
                          }`}
                        >
                          {rel}
                        </p>
                      )}
                    </div>
                    <ChevronRight
                      className="h-4 w-4 text-[var(--text-secondary)]"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
