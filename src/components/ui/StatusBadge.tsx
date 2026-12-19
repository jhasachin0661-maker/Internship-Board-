import { STATUS_BADGE_CLASSES, STATUS_LABELS } from '../../lib/constants'
import type { InternshipStatus } from '../../types/internship'

interface StatusBadgeProps {
  status: InternshipStatus
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGE_CLASSES[status]}`}
    >
      <span
        className="h-1.5 w-1.5 rounded-full bg-current opacity-80"
        aria-hidden="true"
      />
      <span>{STATUS_LABELS[status]}</span>
    </span>
  )
}
