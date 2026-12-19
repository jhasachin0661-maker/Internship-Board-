import { RotateCcw, Trash2 } from 'lucide-react'
import { ErrorState } from './ErrorState'

interface StorageRecoveryBannerProps {
  message: string
  onRestoreDemo: () => void
  onClearStorage: () => void
  isBusy?: boolean
}

export function StorageRecoveryBanner({
  message,
  onRestoreDemo,
  onClearStorage,
  isBusy = false,
}: StorageRecoveryBannerProps) {
  return (
    <ErrorState
      title="Saved data could not be read"
      message={`${message} Your existing localStorage key was not overwritten automatically.`}
      actions={
        <>
          <button
            type="button"
            onClick={onRestoreDemo}
            disabled={isBusy}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[9px] bg-[var(--accent)] px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-50"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Restore Demo Data</span>
          </button>
          <button
            type="button"
            onClick={onClearStorage}
            disabled={isBusy}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[9px] border border-rose-300 bg-white px-3.5 py-2 text-sm font-medium text-rose-700 transition-colors hover:bg-rose-50 disabled:opacity-50 dark:border-rose-800 dark:bg-slate-900 dark:text-rose-300"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Clear Corrupted Storage</span>
          </button>
        </>
      }
    />
  )
}
