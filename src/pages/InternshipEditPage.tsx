import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ChevronRight } from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { EmptyState } from '../components/ui/EmptyState'
import { ErrorState } from '../components/ui/ErrorState'
import { Skeleton } from '../components/ui/Skeleton'
import { useToast } from '../components/ui/ToastProvider'
import { InternshipForm } from '../features/internships/InternshipForm'
import { internshipService } from '../services/internshipService'
import type {
  CreateInternshipInput,
  Internship,
  ServiceError,
} from '../types/internship'

export function InternshipEditPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { showToast } = useToast()

  const [record, setRecord] = useState<Internship | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<ServiceError | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [serverErrors, setServerErrors] = useState<Record<string, string>>({})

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

  const handleSubmit = async (values: CreateInternshipInput) => {
    if (!id) return
    setIsSubmitting(true)
    setServerErrors({})
    const res = await internshipService.update(id, values)
    setIsSubmitting(false)

    if (res.success) {
      showToast(
        `Updated ${res.data.companyName} — ${res.data.roleTitle}.`,
        'success',
      )
      navigate(`/internships/${res.data.id}`)
      return
    }

    if (res.error.fields) {
      setServerErrors(res.error.fields)
    }
    showToast(res.error.message, 'error')
  }

  return (
    <AppShell
      title="Edit Internship"
      subtitle={
        record ? `${record.companyName} — ${record.roleTitle}` : undefined
      }
    >
      <nav
        aria-label="Breadcrumb"
        className="mb-4 flex items-center gap-1.5 text-xs text-[var(--text-secondary)]"
      >
        <Link to="/internships" className="hover:text-[var(--accent)]">
          Internships
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        {record && (
          <>
            <Link
              to={`/internships/${record.id}`}
              className="truncate hover:text-[var(--accent)]"
            >
              {record.companyName}
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </>
        )}
        <span className="font-medium text-[var(--text-primary)]">Edit</span>
      </nav>

      {loading ? (
        <Skeleton className="h-96 w-full rounded-[14px]" />
      ) : error?.code === 'NOT_FOUND' ? (
        <EmptyState
          title="Internship record not found"
          description="Cannot edit a record that does not exist in local storage."
          primaryAction={
            <Link
              to="/internships"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[9px] bg-[var(--accent)] px-4 py-2.5 text-sm font-medium text-white"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Return to Internships</span>
            </Link>
          }
        />
      ) : error ? (
        <ErrorState title="Unable to load record" message={error.message} />
      ) : record ? (
        <InternshipForm
          initialData={record}
          submitLabel="Save Changes"
          isSubmitting={isSubmitting}
          serverErrors={serverErrors}
          onSubmit={handleSubmit}
          onCancel={() => navigate(`/internships/${record.id}`)}
        />
      ) : null}
    </AppShell>
  )
}
