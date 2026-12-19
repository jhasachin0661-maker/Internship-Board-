import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { useToast } from '../components/ui/ToastProvider'
import { InternshipForm } from '../features/internships/InternshipForm'
import { internshipService } from '../services/internshipService'
import type { CreateInternshipInput } from '../types/internship'

export function InternshipNewPage() {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [serverErrors, setServerErrors] = useState<Record<string, string>>({})

  const handleSubmit = async (values: CreateInternshipInput) => {
    setIsSubmitting(true)
    setServerErrors({})
    const res = await internshipService.create(values)
    setIsSubmitting(false)

    if (res.success) {
      showToast(
        `Added ${res.data.companyName} — ${res.data.roleTitle}.`,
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
      title="Add Internship"
      subtitle="Record a new internship opportunity or application."
    >
      <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
        <Link to="/internships" className="hover:text-[var(--accent)]">
          Internships
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-medium text-[var(--text-primary)]">New</span>
      </nav>

      <InternshipForm
        submitLabel="Save Internship"
        isSubmitting={isSubmitting}
        serverErrors={serverErrors}
        onSubmit={handleSubmit}
        onCancel={() => navigate('/internships')}
      />
    </AppShell>
  )
}
