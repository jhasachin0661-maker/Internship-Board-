import { Link } from 'react-router-dom'
import { ChevronRight, Clock } from 'lucide-react'
import { formatDate } from '../../lib/formatters'
import type { Internship } from '../../types/internship'
import { StatusBadge } from '../ui/StatusBadge'

interface RecentActivityListProps {
  records: Internship[]
}

export function RecentActivityList({ records }: RecentActivityListProps) {
  return (
    <section className="rounded-[14px] border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Clock
            className="h-4 w-4 text-[var(--accent)]"
            aria-hidden="true"
          />
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Recently Updated
          </h2>
        </div>
        <Link
          to="/internships"
          className="text-xs font-medium text-[var(--accent)] hover:underline"
        >
          Open list
        </Link>
      </div>

      {records.length === 0 ? (
        <p className="mt-4 text-sm text-[var(--text-secondary)]">
          No internship activity recorded yet.
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-[var(--border-color)]">
          {records.map((item) => (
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
                <div className="flex shrink-0 items-center gap-2.5">
                  <StatusBadge status={item.status} />
                  <span className="hidden text-xs text-[var(--text-secondary)] sm:inline">
                    {formatDate(item.updatedAt)}
                  </span>
                  <ChevronRight
                    className="h-4 w-4 text-[var(--text-secondary)]"
                    aria-hidden="true"
                  />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
