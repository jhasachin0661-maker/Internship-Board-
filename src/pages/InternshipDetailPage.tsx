import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Calendar,
  ChevronRight,
  ExternalLink,
  Mail,
  MapPin,
  Pencil,
  Trash2,
  User,
  Wallet,
} from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { EmptyState } from '../components/ui/EmptyState'
import { ErrorState } from '../components/ui/ErrorState'
import { Skeleton } from '../components/ui/Skeleton'
import { StatusBadge } from '../components/ui/StatusBadge'
import { useToast } from '../components/ui/ToastProvider'
import { WORK_MODE_LABELS } from '../lib/constants'
import {
  formatDate,
  formatRelativeDeadline,
  formatStipend,
} from '../lib/formatters'
import { internshipService } from '../services/internshipService'
import type { Internship, ServiceError } from '../types/internship'

export function InternshipDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { showToast } = useToast()

  const [record, setRecord] = useState<Internship | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<ServiceError | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const loadRecord = useCallback(async () => {
    if (!id) return
    setLoading(true)
    setError(null)
    const res = await internshipService.getById(id)
    if (res.success) {
      setRecord(res.data)
    } else {
      setError(res.error)
    }
    setLoading(false)
  }, [id])

  useEffect(() => {
    void loadRecord()
  }, [loadRecord])

  const handleDelete = async () => {
    if (!record) return
    setIsDeleting(true)
    const res = await internshipService.remove(record.id)
    setIsDeleting(false)
    if (res.success) {
      showToast(
        `Deleted ${record.companyName} — ${record.roleTitle}.`,
        'success',
      )
      navigate('/internships')
    } else {
      showToast(res.error.message, 'error')
    }
  }

  return (
    <AppShell
      title={record ? record.companyName : 'Internship Details'}
      subtitle={record ? record.roleTitle : undefined}
    >
      <nav
        aria-label="Breadcrumb"
        className="mb-4 flex items-center gap-1.5 text-xs text-[var(--text-secondary)]"
      >
        <Link to="/internships" className="hover:text-[var(--accent)]">
          Internships
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="truncate font-medium text-[var(--text-primary)]">
          {record ? `${record.companyName} — ${record.roleTitle}` : 'Detail'}
        </span>
      </nav>

      {loading ? (
        <Skeleton className="h-80 w-full rounded-[14px]" />
      ) : error?.code === 'NOT_FOUND' ? (
        <EmptyState
          title="Internship record not found"
          description="This record may have been deleted or the URL ID does not exist in local storage."
          primaryAction={
            <Link
              to="/internships"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[9px] bg-[var(--accent)] px-4 py-2.5 text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Return to Internships</span>
            </Link>
          }
        />
      ) : error ? (
        <ErrorState title="Could not load record" message={error.message} />
      ) : record ? (
        <div className="space-y-6">
          {/* Header Card */}
          <section className="rounded-[14px] border border-[var(--border-color)] bg-[var(--bg-surface)] p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-xl font-semibold text-[var(--text-primary)]">
                    {record.companyName}
                  </h2>
                  <StatusBadge status={record.status} />
                </div>
                <p className="mt-1 text-base text-[var(--text-secondary)]">
                  {record.roleTitle}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to={`/internships/${record.id}/edit`}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[9px] border border-[var(--border-color)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                  <span>Edit</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setConfirmOpen(true)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[9px] border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-medium text-rose-700 hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  <span>Delete</span>
                </button>
              </div>
            </div>

            {/* Key Metadata Grid */}
            <dl className="mt-6 grid grid-cols-1 gap-4 border-t border-[var(--border-color)] pt-6 sm:grid-cols-2 lg:grid-cols-4">
              <div className="flex items-start gap-2.5">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-secondary)]"
                  aria-hidden="true"
                />
                <div>
                  <dt className="text-xs font-medium text-[var(--text-secondary)]">
                    Location & Mode
                  </dt>
                  <dd className="mt-0.5 text-sm font-medium text-[var(--text-primary)]">
                    {WORK_MODE_LABELS[record.workMode]}
                    {record.location ? ` · ${record.location}` : ''}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Wallet
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-secondary)]"
                  aria-hidden="true"
                />
                <div>
                  <dt className="text-xs font-medium text-[var(--text-secondary)]">
                    Stipend
                  </dt>
                  <dd className="mt-0.5 text-sm font-medium text-[var(--text-primary)]">
                    {formatStipend(
                      record.stipendAmount,
                      record.stipendCurrency,
                    )}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Calendar
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-secondary)]"
                  aria-hidden="true"
                />
                <div>
                  <dt className="text-xs font-medium text-[var(--text-secondary)]">
                    Application Date
                  </dt>
                  <dd className="mt-0.5 text-sm font-medium text-[var(--text-primary)]">
                    {formatDate(record.applicationDate)}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Calendar
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-secondary)]"
                  aria-hidden="true"
                />
                <div>
                  <dt className="text-xs font-medium text-[var(--text-secondary)]">
                    Deadline
                  </dt>
                  <dd className="mt-0.5 text-sm font-medium text-[var(--text-primary)]">
                    {formatDate(record.deadline)}
                    {record.deadline && (
                      <span className="ml-1.5 text-xs text-[var(--text-secondary)]">
                        ({formatRelativeDeadline(record.deadline)})
                      </span>
                    )}
                  </dd>
                </div>
              </div>
            </dl>
          </section>

          {/* Details & Notes */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <section className="rounded-[14px] border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 lg:col-span-2">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Notes
              </h3>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-[var(--text-secondary)]">
                {record.notes || 'No notes recorded for this opportunity.'}
              </p>
            </section>

            <section className="space-y-4 rounded-[14px] border border-[var(--border-color)] bg-[var(--bg-surface)] p-6">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Contact & Source
              </h3>

              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-2.5">
                  <User
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-secondary)]"
                    aria-hidden="true"
                  />
                  <div>
                    <span className="block text-xs text-[var(--text-secondary)]">
                      Contact Name
                    </span>
                    <span className="font-medium text-[var(--text-primary)]">
                      {record.contactName || '—'}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Mail
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-secondary)]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <span className="block text-xs text-[var(--text-secondary)]">
                      Contact Email
                    </span>
                    {record.contactEmail ? (
                      <a
                        href={`mailto:${record.contactEmail}`}
                        className="break-all font-medium text-[var(--accent)] hover:underline"
                      >
                        {record.contactEmail}
                      </a>
                    ) : (
                      <span className="text-[var(--text-primary)]">—</span>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <ExternalLink
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-secondary)]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <span className="block text-xs text-[var(--text-secondary)]">
                      Job Posting
                    </span>
                    {record.sourceUrl ? (
                      <a
                        href={record.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 break-all font-medium text-[var(--accent)] hover:underline"
                      >
                        <span>Open posting</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                      </a>
                    ) : (
                      <span className="text-[var(--text-primary)]">—</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="border-t border-[var(--border-color)] pt-3 text-xs text-[var(--text-secondary)]">
                <p>Created: {formatDate(record.createdAt)}</p>
                <p className="mt-0.5">
                  Last updated: {formatDate(record.updatedAt)}
                </p>
              </div>
            </section>
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={confirmOpen}
        title="Delete internship record?"
        description={
          record
            ? `Are you sure you want to delete "${record.companyName} — ${record.roleTitle}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete record"
        isLoading={isDeleting}
        onConfirm={() => void handleDelete()}
        onCancel={() => setConfirmOpen(false)}
      />
    </AppShell>
  )
}
