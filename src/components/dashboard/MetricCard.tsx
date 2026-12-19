import type { ReactNode } from 'react'

interface MetricCardProps {
  label: string
  value: number
  hint?: string
  icon: ReactNode
}

export function MetricCard({ label, value, hint, icon }: MetricCardProps) {
  return (
    <div className="rounded-[14px] border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium tracking-wide text-[var(--text-secondary)] uppercase">
          {label}
        </span>
        <span className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-[var(--accent-soft)] text-[var(--accent)]">
          {icon}
        </span>
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
        {value}
      </p>
      {hint && (
        <p className="mt-1 text-xs text-[var(--text-secondary)]">{hint}</p>
      )}
    </div>
  )
}
