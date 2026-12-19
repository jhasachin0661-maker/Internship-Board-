import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Database,
  Download,
  Eye,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { EmptyState } from '../components/ui/EmptyState'
import { ErrorState } from '../components/ui/ErrorState'
import { Skeleton } from '../components/ui/Skeleton'
import { StatusBadge } from '../components/ui/StatusBadge'
import { StorageRecoveryBanner } from '../components/ui/StorageRecoveryBanner'
import { useToast } from '../components/ui/ToastProvider'
import {
  ALLOWED_SORT_FIELDS,
  DEFAULT_PAGE_SIZE,
  INTERNSHIP_STATUSES,
  SORT_FIELD_LABELS,
  STATUS_LABELS,
  WORK_MODE_LABELS,
} from '../lib/constants'
import {
  formatDate,
  formatStipend,
  internshipsToCsv,
} from '../lib/formatters'
import { internshipService } from '../services/internshipService'
import type {
  Internship,
  InternshipStatus,
  PaginationMeta,
  ServiceError,
  SortField,
  SortOrder,
} from '../types/internship'

export function InternshipsPage() {
  const { showToast } = useToast()
  const [searchParams, setSearchParams] = useSearchParams()

  const initialQ = searchParams.get('q') ?? ''
  const rawStatus = searchParams.get('status') ?? 'all'
  const initialStatus: InternshipStatus | 'all' =
    rawStatus === 'all' ||
    INTERNSHIP_STATUSES.includes(rawStatus as InternshipStatus)
      ? (rawStatus as InternshipStatus | 'all')
      : 'all'
  const rawSort = searchParams.get('sortBy') ?? 'updatedAt'
  const initialSortBy: SortField = ALLOWED_SORT_FIELDS.includes(
    rawSort as SortField,
  )
    ? (rawSort as SortField)
    : 'updatedAt'
  const initialOrder: SortOrder =
    searchParams.get('order') === 'asc' ? 'asc' : 'desc'

  const [q, setQ] = useState(initialQ)
  const [status, setStatus] = useState<InternshipStatus | 'all'>(initialStatus)
  const [sortBy, setSortBy] = useState<SortField>(initialSortBy)
  const [order, setOrder] = useState<SortOrder>(initialOrder)
  const [page, setPage] = useState(1)

  const [records, setRecords] = useState<Internship[]>([])
  const [meta, setMeta] = useState<PaginationMeta>({
    page: 1,
    limit: DEFAULT_PAGE_SIZE,
    total: 0,
    totalPages: 1,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<ServiceError | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Internship | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isSeeding, setIsSeeding] = useState(false)

  // Sync URL ?q= when navigating from topbar search
  useEffect(() => {
    const urlQ = searchParams.get('q') ?? ''
    if (urlQ !== q) {
      setQ(urlQ)
      setPage(1)
    }
  }, [searchParams]) // eslint-disable-line react-hooks/exhaustive-deps

  const fetchList = useCallback(async () => {
    setLoading(true)
    setError(null)
    const res = await internshipService.list({
      page,
      limit: DEFAULT_PAGE_SIZE,
      q,
      status,
      sortBy,
      order,
    })
    if (res.success) {
      setRecords(res.data)
      setMeta(res.meta)
      if (res.meta.page !== page) {
        setPage(res.meta.page)
      }
    } else {
      setError(res.error)
    }
    setLoading(false)
  }, [page, q, status, sortBy, order])

  useEffect(() => {
    void fetchList()
  }, [fetchList])

  const handleSearchChange = (value: string) => {
    setQ(value)
    setPage(1)
    const next = new URLSearchParams(searchParams)
    if (value.trim()) next.set('q', value)
    else next.delete('q')
    setSearchParams(next, { replace: true })
  }

  const handleStatusChange = (nextStatus: InternshipStatus | 'all') => {
    setStatus(nextStatus)
    setPage(1)
    const next = new URLSearchParams(searchParams)
    if (nextStatus !== 'all') next.set('status', nextStatus)
    else next.delete('status')
    setSearchParams(next, { replace: true })
  }

  const handleClearFilters = () => {
    setQ('')
    setStatus('all')
    setSortBy('updatedAt')
    setOrder('desc')
    setPage(1)
    setSearchParams({}, { replace: true })
  }

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    setIsDeleting(true)
    const res = await internshipService.remove(deleteTarget.id)
    setIsDeleting(false)
    if (res.success) {
      showToast(
        `Deleted ${deleteTarget.companyName} — ${deleteTarget.roleTitle}.`,
        'success',
      )
      setDeleteTarget(null)
      void fetchList()
    } else {
      showToast(res.error.message, 'error')
    }
  }

  const handleSeedDemo = async () => {
    setIsSeeding(true)
    const res = await internshipService.seedDemoData()
    setIsSeeding(false)
    if (res.success) {
      showToast('Loaded 10 demo internship records.', 'success')
      setPage(1)
      void fetchList()
    } else {
      showToast(res.error.message, 'error')
    }
  }

  const handleClearCorrupted = async () => {
    setIsSeeding(true)
    const res = await internshipService.clearAll()
    setIsSeeding(false)
    if (res.success) {
      showToast('Cleared corrupted storage data.', 'info')
      void fetchList()
    } else {
      showToast(res.error.message, 'error')
    }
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
    showToast(`Exported ${res.data.length} records to CSV.`, 'success')
  }

  const hasFilters = q.trim() !== '' || status !== 'all'
  const startIndex = meta.total === 0 ? 0 : (meta.page - 1) * meta.limit + 1
  const endIndex = Math.min(meta.total, meta.page * meta.limit)

  return (
    <AppShell
      title="Internships"
      subtitle={`${meta.total} ${meta.total === 1 ? 'record' : 'records'} matching current view`}
    >
      <div className="space-y-5">
        {/* Controls Bar */}
        <div className="rounded-[14px] border border-[var(--border-color)] bg-[var(--bg-surface)] p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={q}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search by company, role, or location..."
                aria-label="Search internships"
                className="min-h-[42px] w-full rounded-[9px] border border-[var(--border-color)] bg-[var(--bg-primary)] pr-9 pl-9 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20"
              />
              {q && (
                <button
                  type="button"
                  onClick={() => handleSearchChange('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Filter by status"
                value={status}
                onChange={(e) =>
                  handleStatusChange(
                    e.target.value as InternshipStatus | 'all',
                  )
                }
                className="min-h-[42px] rounded-[9px] border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20"
              >
                <option value="all">All statuses</option>
                {INTERNSHIP_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {STATUS_LABELS[st]}
                  </option>
                ))}
              </select>

              <select
                aria-label="Sort by field"
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value as SortField)
                  setPage(1)
                }}
                className="min-h-[42px] rounded-[9px] border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20"
              >
                {ALLOWED_SORT_FIELDS.map((field) => (
                  <option key={field} value={field}>
                    Sort: {SORT_FIELD_LABELS[field]}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => {
                  setOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))
                  setPage(1)
                }}
                aria-label={`Sort direction: ${order === 'asc' ? 'Ascending' : 'Descending'}`}
                title={`Direction: ${order === 'asc' ? 'Ascending' : 'Descending'}`}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-[9px] border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
              >
                <ArrowUpDown className="h-4 w-4" aria-hidden="true" />
                <span className="uppercase">{order}</span>
              </button>

              <button
                type="button"
                onClick={() => void handleExportCsv()}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-[9px] border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>CSV</span>
              </button>
            </div>
          </div>
        </div>

        {/* Content Area */}
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full rounded-[14px]" />
            ))}
          </div>
        ) : error?.code === 'CORRUPTED_STORAGE' ? (
          <StorageRecoveryBanner
            message={error.message}
            onRestoreDemo={handleSeedDemo}
            onClearStorage={handleClearCorrupted}
            isBusy={isSeeding}
          />
        ) : error ? (
          <ErrorState
            title="Could not load internships"
            message={error.message}
            actions={
              <button
                type="button"
                onClick={() => void fetchList()}
                className="inline-flex min-h-[40px] items-center rounded-[9px] bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white"
              >
                Retry
              </button>
            }
          />
        ) : records.length === 0 && hasFilters ? (
          <EmptyState
            title="No internships match your filters"
            description="Try adjusting your search query or clearing the active status filter."
            primaryAction={
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[9px] bg-[var(--accent)] px-4 py-2.5 text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
              >
                Clear filters
              </button>
            }
          />
        ) : records.length === 0 ? (
          <EmptyState
            title="No internships saved yet"
            description="Add your first internship opportunity or load realistic demo records to explore the workspace."
            primaryAction={
              <Link
                to="/internships/new"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[9px] bg-[var(--accent)] px-4 py-2.5 text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add Internship</span>
              </Link>
            }
            secondaryAction={
              <button
                type="button"
                onClick={handleSeedDemo}
                disabled={isSeeding}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[9px] border border-[var(--border-color)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] disabled:opacity-50"
              >
                <Database className="h-4 w-4" aria-hidden="true" />
                <span>{isSeeding ? 'Loading...' : 'Load Demo Data'}</span>
              </button>
            }
          />
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-hidden rounded-[14px] border border-[var(--border-color)] bg-[var(--bg-surface)] md:block">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[var(--border-color)] bg-[var(--bg-subtle)] text-xs font-semibold tracking-wide text-[var(--text-secondary)] uppercase">
                      <th className="px-4 py-3">Company & Role</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Mode / Location</th>
                      <th className="px-4 py-3">Stipend</th>
                      <th className="px-4 py-3">Deadline</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-color)]">
                    {records.map((item) => (
                      <tr
                        key={item.id}
                        className="transition-colors hover:bg-[var(--bg-subtle)]/60"
                      >
                        <td className="px-4 py-3.5">
                          <Link
                            to={`/internships/${item.id}`}
                            className="font-semibold text-[var(--text-primary)] hover:text-[var(--accent)]"
                          >
                            {item.companyName}
                          </Link>
                          <p className="text-xs text-[var(--text-secondary)]">
                            {item.roleTitle}
                          </p>
                        </td>
                        <td className="px-4 py-3.5">
                          <StatusBadge status={item.status} />
                        </td>
                        <td className="px-4 py-3.5 text-xs text-[var(--text-secondary)]">
                          <span className="font-medium text-[var(--text-primary)]">
                            {WORK_MODE_LABELS[item.workMode]}
                          </span>
                          {item.location ? ` · ${item.location}` : ''}
                        </td>
                        <td className="px-4 py-3.5 text-sm text-[var(--text-primary)]">
                          {formatStipend(
                            item.stipendAmount,
                            item.stipendCurrency,
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-[var(--text-secondary)]">
                          {formatDate(item.deadline)}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center justify-end gap-1">
                            <Link
                              to={`/internships/${item.id}`}
                              aria-label={`View ${item.companyName}`}
                              title="View details"
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                            >
                              <Eye className="h-4 w-4" aria-hidden="true" />
                            </Link>
                            <Link
                              to={`/internships/${item.id}/edit`}
                              aria-label={`Edit ${item.companyName}`}
                              title="Edit"
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                            >
                              <Pencil className="h-4 w-4" aria-hidden="true" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(item)}
                              aria-label={`Delete ${item.companyName}`}
                              title="Delete"
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile Cards */}
            <div className="space-y-3 md:hidden">
              {records.map((item) => (
                <article
                  key={item.id}
                  className="rounded-[14px] border border-[var(--border-color)] bg-[var(--bg-surface)] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        to={`/internships/${item.id}`}
                        className="block truncate text-base font-semibold text-[var(--text-primary)] hover:text-[var(--accent)]"
                      >
                        {item.companyName}
                      </Link>
                      <p className="truncate text-sm text-[var(--text-secondary)]">
                        {item.roleTitle}
                      </p>
                    </div>
                    <StatusBadge status={item.status} />
                  </div>

                  <dl className="mt-3 grid grid-cols-2 gap-2 text-xs text-[var(--text-secondary)]">
                    <div>
                      <dt className="font-medium">Mode / Location</dt>
                      <dd className="text-[var(--text-primary)]">
                        {WORK_MODE_LABELS[item.workMode]}
                        {item.location ? ` · ${item.location}` : ''}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-medium">Stipend</dt>
                      <dd className="text-[var(--text-primary)]">
                        {formatStipend(
                          item.stipendAmount,
                          item.stipendCurrency,
                        )}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-medium">Deadline</dt>
                      <dd className="text-[var(--text-primary)]">
                        {formatDate(item.deadline)}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-medium">Updated</dt>
                      <dd className="text-[var(--text-primary)]">
                        {formatDate(item.updatedAt)}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-4 flex items-center justify-end gap-2 border-t border-[var(--border-color)] pt-3">
                    <Link
                      to={`/internships/${item.id}`}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[8px] border border-[var(--border-color)] px-3 text-xs font-medium text-[var(--text-primary)]"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>View</span>
                    </Link>
                    <Link
                      to={`/internships/${item.id}/edit`}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[8px] border border-[var(--border-color)] px-3 text-xs font-medium text-[var(--text-primary)]"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[8px] border border-rose-200 px-3 text-xs font-medium text-rose-600 dark:border-rose-900 dark:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {/* Pagination Footer */}
            <div className="flex flex-col items-center justify-between gap-3 rounded-[14px] border border-[var(--border-color)] bg-[var(--bg-surface)] px-4 py-3 sm:flex-row">
              <p className="text-xs text-[var(--text-secondary)]">
                Showing <span className="font-medium">{startIndex}</span>–
                <span className="font-medium">{endIndex}</span> of{' '}
                <span className="font-medium">{meta.total}</span> records
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={meta.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-[8px] border border-[var(--border-color)] px-3 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Previous</span>
                </button>
                <span className="text-xs font-medium text-[var(--text-secondary)]">
                  Page {meta.page} of {meta.totalPages}
                </span>
                <button
                  type="button"
                  disabled={meta.page >= meta.totalPages}
                  onClick={() =>
                    setPage((p) => Math.min(meta.totalPages, p + 1))
                  }
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-[8px] border border-[var(--border-color)] px-3 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete internship record?"
        description={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.companyName} — ${deleteTarget.roleTitle}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete record"
        isLoading={isDeleting}
        onConfirm={() => void handleDeleteConfirm()}
        onCancel={() => setDeleteTarget(null)}
      />
    </AppShell>
  )
}
