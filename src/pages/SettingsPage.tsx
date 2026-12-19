import { useRef, useState } from 'react'
import {
  Database,
  Download,
  Info,
  Moon,
  RotateCcw,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { useTheme } from '../components/layout/ThemeContext'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { useToast } from '../components/ui/ToastProvider'
import { STORAGE_KEY } from '../lib/constants'
import { internshipsToCsv } from '../lib/formatters'
import { internshipService } from '../services/internshipService'

export function SettingsPage() {
  const { theme, toggleTheme } = useTheme()
  const { showToast } = useToast()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [confirmClearOpen, setConfirmClearOpen] = useState(false)
  const [confirmResetOpen, setConfirmResetOpen] = useState(false)
  const [isBusy, setIsBusy] = useState(false)

  const handleResetDemo = async () => {
    setIsBusy(true)
    const res = await internshipService.seedDemoData()
    setIsBusy(false)
    setConfirmResetOpen(false)
    if (res.success) {
      showToast('Restored 10 demo internship records.', 'success')
    } else {
      showToast(res.error.message, 'error')
    }
  }

  const handleClearAll = async () => {
    setIsBusy(true)
    const res = await internshipService.clearAll()
    setIsBusy(false)
    setConfirmClearOpen(false)
    if (res.success) {
      showToast(
        'Cleared all internship records from this browser.',
        'info',
      )
    } else {
      showToast(res.error.message, 'error')
    }
  }

  const handleExportJson = async () => {
    const res = await internshipService.listAll()
    if (!res.success) {
      showToast(res.error.message, 'error')
      return
    }
    const payload = JSON.stringify(
      { version: 1, exportedAt: new Date().toISOString(), records: res.data },
      null,
      2,
    )
    const blob = new Blob([payload], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `internshipos-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    showToast(`Exported ${res.data.length} records as JSON.`, 'success')
  }

  const handleExportCsv = async () => {
    const res = await internshipService.listAll()
    if (!res.success) {
      showToast(res.error.message, 'error')
      return
    }
    if (res.data.length === 0) {
      showToast('No records to export.', 'info')
      return
    }
    const csv = internshipsToCsv(res.data)
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `internshipos-export-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
    showToast(`Exported ${res.data.length} records as CSV.`, 'success')
  }

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const text = await file.text()
    const res = await internshipService.importRecords(text)
    if (res.success) {
      showToast(`Imported ${res.data.count} internship records.`, 'success')
    } else {
      showToast(res.error.message, 'error')
    }
    e.target.value = ''
  }

  return (
    <AppShell
      title="Settings"
      subtitle="Local data controls, backups, and appearance preferences."
    >
      <div className="space-y-6">
        {/* Appearance */}
        <section className="rounded-[14px] border border-[var(--border-color)] bg-[var(--bg-surface)] p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Appearance
              </h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Switch between light and dark workspace themes.
              </p>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex min-h-[42px] items-center gap-2 self-start rounded-[9px] border border-[var(--border-color)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-4 w-4" aria-hidden="true" />
                  <span>Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4" aria-hidden="true" />
                  <span>Dark Mode</span>
                </>
              )}
            </button>
          </div>
        </section>

        {/* Local Data Controls */}
        <section className="rounded-[14px] border border-[var(--border-color)] bg-[var(--bg-surface)] p-6">
          <div className="flex items-center gap-2">
            <Database
              className="h-4 w-4 text-[var(--accent)]"
              aria-hidden="true"
            />
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Local Data Management
            </h2>
          </div>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            All records are stored locally in this browser under{' '}
            <code className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-xs">
              {STORAGE_KEY}
            </code>
            . Clearing or resetting affects this browser only.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-[9px] bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Load / Reset Demo Data</span>
            </button>

            <button
              type="button"
              onClick={() => void handleExportJson()}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-[9px] border border-[var(--border-color)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Export JSON Backup</span>
            </button>

            <button
              type="button"
              onClick={() => void handleExportCsv()}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-[9px] border border-[var(--border-color)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Export CSV</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-[9px] border border-[var(--border-color)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>Import JSON</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={(e) => void handleImportJson(e)}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => setConfirmClearOpen(true)}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-[9px] border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-medium text-rose-700 hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>Clear All Local Data</span>
            </button>
          </div>
        </section>

        {/* Honest Architecture Notice */}
        <section className="rounded-[14px] border border-[var(--border-color)] bg-[var(--bg-surface)] p-6">
          <div className="flex items-start gap-3">
            <Info
              className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Architecture & Scope Notice
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                InternshipOS is a <strong>frontend-only prototype</strong>{' '}
                built with React, TypeScript, Tailwind CSS, Zod, and a
                simulated REST service boundary (
                <code>InternshipService</code> + <code>LocalRepository</code>).
                Data is persisted in browser <code>localStorage</code> on this
                origin and device only—there is no live backend server,
                multi-user authentication, or remote database in v1.
              </p>
            </div>
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={confirmResetOpen}
        title="Load demo dataset?"
        description="This will replace your current local internship records with 10 fictional demo records. This affects this browser only."
        confirmLabel="Load Demo Data"
        isDestructive={false}
        isLoading={isBusy}
        onConfirm={() => void handleResetDemo()}
        onCancel={() => setConfirmResetOpen(false)}
      />

      <ConfirmDialog
        open={confirmClearOpen}
        title="Clear all local data?"
        description="This will permanently delete all saved internship records from localStorage in this browser only. Export a JSON or CSV backup first if needed."
        confirmLabel="Clear Local Data"
        isDestructive
        isLoading={isBusy}
        onConfirm={() => void handleClearAll()}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </AppShell>
  )
}
