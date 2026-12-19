import type { ReactNode } from 'react'
import { AlertCircle } from 'lucide-react'

interface ErrorStateProps {
  title: string
  message: string
  actions?: ReactNode
}

export function ErrorState({ title, message, actions }: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="rounded-[14px] border border-rose-200 bg-rose-50/80 p-5 dark:border-rose-900 dark:bg-rose-950/40"
    >
      <div className="flex items-start gap-3">
        <AlertCircle
          className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400"
          aria-hidden="true"
        />
        <div className="flex-1">
          <h3 className="text-sm font-semibold text-rose-900 dark:text-rose-100">
            {title}
          </h3>
          <p className="mt-1 text-sm text-rose-800 dark:text-rose-200">
            {message}
          </p>
          {actions && (
            <div className="mt-4 flex flex-wrap gap-2.5">{actions}</div>
          )}
        </div>
      </div>
    </div>
  )
}
