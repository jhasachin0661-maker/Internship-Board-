import { useRef, useState } from 'react'
import {
  INTERNSHIP_STATUSES,
  STATUS_LABELS,
  STIPEND_CURRENCIES,
  WORK_MODES,
  WORK_MODE_LABELS,
} from '../../lib/constants'
import { createInternshipSchema, formatZodErrors } from '../../lib/validation'
import type {
  CreateInternshipInput,
  Internship,
  InternshipStatus,
  StipendCurrency,
  WorkMode,
} from '../../types/internship'

interface InternshipFormProps {
  initialData?: Internship
  submitLabel: string
  isSubmitting?: boolean
  serverErrors?: Record<string, string>
  onSubmit: (values: CreateInternshipInput) => Promise<void>
  onCancel: () => void
}

interface FormState {
  companyName: string
  roleTitle: string
  status: InternshipStatus
  location: string
  workMode: WorkMode
  sourceUrl: string
  stipendAmount: string
  stipendCurrency: StipendCurrency
  applicationDate: string
  deadline: string
  notes: string
  contactName: string
  contactEmail: string
  confirmPastDeadline: boolean
}

function buildInitialState(initial?: Internship): FormState {
  return {
    companyName: initial?.companyName ?? '',
    roleTitle: initial?.roleTitle ?? '',
    status: initial?.status ?? 'saved',
    location: initial?.location ?? '',
    workMode: initial?.workMode ?? 'unspecified',
    sourceUrl: initial?.sourceUrl ?? '',
    stipendAmount:
      initial?.stipendAmount !== null && initial?.stipendAmount !== undefined
        ? String(initial.stipendAmount)
        : '',
    stipendCurrency: initial?.stipendCurrency ?? 'INR',
    applicationDate: initial?.applicationDate ?? '',
    deadline: initial?.deadline ?? '',
    notes: initial?.notes ?? '',
    contactName: initial?.contactName ?? '',
    contactEmail: initial?.contactEmail ?? '',
    confirmPastDeadline: false,
  }
}

export function InternshipForm({
  initialData,
  submitLabel,
  isSubmitting = false,
  serverErrors,
  onSubmit,
  onCancel,
}: InternshipFormProps) {
  const [form, setForm] = useState<FormState>(() =>
    buildInitialState(initialData),
  )
  const [errors, setErrors] = useState<Record<string, string>>({})
  const formRef = useRef<HTMLFormElement>(null)

  const mergedErrors = { ...errors, ...serverErrors }

  const updateField = <K extends keyof FormState>(
    key: K,
    value: FormState[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[key]
        return next
      })
    }
  }

  const focusFirstInvalid = (fieldErrors: Record<string, string>) => {
    const firstKey = Object.keys(fieldErrors)[0]
    if (!firstKey || !formRef.current) return
    const el = formRef.current.querySelector<HTMLElement>(
      `[name="${firstKey}"]`,
    )
    el?.focus()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const payload: CreateInternshipInput = {
      companyName: form.companyName,
      roleTitle: form.roleTitle,
      status: form.status,
      location: form.location,
      workMode: form.workMode,
      sourceUrl: form.sourceUrl.trim() || null,
      stipendAmount:
        form.stipendAmount.trim() === '' ? null : Number(form.stipendAmount),
      stipendCurrency: form.stipendCurrency,
      applicationDate: form.applicationDate.trim() || null,
      deadline: form.deadline.trim() || null,
      notes: form.notes,
      contactName: form.contactName,
      contactEmail: form.contactEmail.trim() || null,
      confirmPastDeadline: form.confirmPastDeadline,
    }

    const parsed = createInternshipSchema.safeParse(payload)
    if (!parsed.success) {
      const fieldErrors = formatZodErrors(parsed.error)
      setErrors(fieldErrors)
      focusFirstInvalid(fieldErrors)
      return
    }

    setErrors({})
    await onSubmit(payload)
  }

  const showPastDeadlineConfirm =
    Boolean(form.applicationDate && form.deadline) &&
    form.deadline < form.applicationDate

  const inputClass = (hasError?: boolean) =>
    `w-full min-h-[42px] rounded-[9px] border bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:ring-2 ${
      hasError
        ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
        : 'border-[var(--border-color)] focus:border-[var(--accent)] focus:ring-[var(--accent)]/20'
    }`

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      className="space-y-6"
    >
      {/* Section 1: Opportunity */}
      <section className="rounded-[14px] border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:p-6">
        <h2 className="text-base font-semibold text-[var(--text-primary)]">
          Opportunity Details
        </h2>
        <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
          Core role, company, and compensation information.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="companyName"
              className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
            >
              Company name <span className="text-rose-600">*</span>
            </label>
            <input
              id="companyName"
              name="companyName"
              type="text"
              required
              value={form.companyName}
              onChange={(e) => updateField('companyName', e.target.value)}
              placeholder="e.g. Northstar Labs"
              aria-invalid={Boolean(mergedErrors.companyName)}
              aria-describedby={
                mergedErrors.companyName ? 'companyName-error' : undefined
              }
              className={inputClass(Boolean(mergedErrors.companyName))}
            />
            {mergedErrors.companyName && (
              <p
                id="companyName-error"
                className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {mergedErrors.companyName}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="roleTitle"
              className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
            >
              Role title <span className="text-rose-600">*</span>
            </label>
            <input
              id="roleTitle"
              name="roleTitle"
              type="text"
              required
              value={form.roleTitle}
              onChange={(e) => updateField('roleTitle', e.target.value)}
              placeholder="e.g. Frontend Developer Intern"
              aria-invalid={Boolean(mergedErrors.roleTitle)}
              aria-describedby={
                mergedErrors.roleTitle ? 'roleTitle-error' : undefined
              }
              className={inputClass(Boolean(mergedErrors.roleTitle))}
            />
            {mergedErrors.roleTitle && (
              <p
                id="roleTitle-error"
                className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {mergedErrors.roleTitle}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="location"
              className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
            >
              Location
            </label>
            <input
              id="location"
              name="location"
              type="text"
              value={form.location}
              onChange={(e) => updateField('location', e.target.value)}
              placeholder="e.g. Bengaluru, Remote"
              className={inputClass(Boolean(mergedErrors.location))}
            />
          </div>

          <div>
            <label
              htmlFor="workMode"
              className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
            >
              Work mode
            </label>
            <select
              id="workMode"
              name="workMode"
              value={form.workMode}
              onChange={(e) =>
                updateField('workMode', e.target.value as WorkMode)
              }
              className={inputClass(Boolean(mergedErrors.workMode))}
            >
              {WORK_MODES.map((mode) => (
                <option key={mode} value={mode}>
                  {WORK_MODE_LABELS[mode]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="stipendAmount"
              className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
            >
              Monthly stipend
            </label>
            <div className="flex gap-2">
              <select
                aria-label="Stipend currency"
                name="stipendCurrency"
                value={form.stipendCurrency}
                onChange={(e) =>
                  updateField(
                    'stipendCurrency',
                    e.target.value as StipendCurrency,
                  )
                }
                className="min-h-[42px] rounded-[9px] border border-[var(--border-color)] bg-[var(--bg-surface)] px-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20"
              >
                {STIPEND_CURRENCIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                id="stipendAmount"
                name="stipendAmount"
                type="number"
                min={0}
                step="any"
                value={form.stipendAmount}
                onChange={(e) => updateField('stipendAmount', e.target.value)}
                placeholder="e.g. 15000"
                aria-invalid={Boolean(mergedErrors.stipendAmount)}
                aria-describedby={
                  mergedErrors.stipendAmount ? 'stipendAmount-error' : undefined
                }
                className={inputClass(Boolean(mergedErrors.stipendAmount))}
              />
            </div>
            {mergedErrors.stipendAmount && (
              <p
                id="stipendAmount-error"
                className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {mergedErrors.stipendAmount}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="sourceUrl"
              className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
            >
              Job posting URL
            </label>
            <input
              id="sourceUrl"
              name="sourceUrl"
              type="url"
              value={form.sourceUrl}
              onChange={(e) => updateField('sourceUrl', e.target.value)}
              placeholder="https://example.com/jobs/123"
              aria-invalid={Boolean(mergedErrors.sourceUrl)}
              aria-describedby={
                mergedErrors.sourceUrl ? 'sourceUrl-error' : undefined
              }
              className={inputClass(Boolean(mergedErrors.sourceUrl))}
            />
            {mergedErrors.sourceUrl && (
              <p
                id="sourceUrl-error"
                className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {mergedErrors.sourceUrl}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Section 2: Application */}
      <section className="rounded-[14px] border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:p-6">
        <h2 className="text-base font-semibold text-[var(--text-primary)]">
          Application Status & Dates
        </h2>
        <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
          Track where this opportunity stands and key dates.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="status"
              className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
            >
              Status <span className="text-rose-600">*</span>
            </label>
            <select
              id="status"
              name="status"
              value={form.status}
              onChange={(e) =>
                updateField('status', e.target.value as InternshipStatus)
              }
              className={inputClass(Boolean(mergedErrors.status))}
            >
              {INTERNSHIP_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {STATUS_LABELS[st]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="applicationDate"
              className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
            >
              Application date
            </label>
            <input
              id="applicationDate"
              name="applicationDate"
              type="date"
              value={form.applicationDate}
              onChange={(e) => updateField('applicationDate', e.target.value)}
              aria-invalid={Boolean(mergedErrors.applicationDate)}
              className={inputClass(Boolean(mergedErrors.applicationDate))}
            />
            {mergedErrors.applicationDate && (
              <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                {mergedErrors.applicationDate}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="deadline"
              className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
            >
              Deadline
            </label>
            <input
              id="deadline"
              name="deadline"
              type="date"
              value={form.deadline}
              onChange={(e) => updateField('deadline', e.target.value)}
              aria-invalid={Boolean(mergedErrors.deadline)}
              aria-describedby={
                mergedErrors.deadline ? 'deadline-error' : undefined
              }
              className={inputClass(Boolean(mergedErrors.deadline))}
            />
            {mergedErrors.deadline && (
              <p
                id="deadline-error"
                className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {mergedErrors.deadline}
              </p>
            )}
          </div>
        </div>

        {showPastDeadlineConfirm && (
          <label className="mt-4 flex items-start gap-2.5 rounded-[9px] border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
            <input
              type="checkbox"
              name="confirmPastDeadline"
              checked={form.confirmPastDeadline}
              onChange={(e) =>
                updateField('confirmPastDeadline', e.target.checked)
              }
              className="mt-0.5 h-4 w-4 rounded border-amber-400 text-[var(--accent)] focus:ring-[var(--accent)]"
            />
            <span>
              The deadline is earlier than the application date. Check this box
              to confirm saving anyway.
            </span>
          </label>
        )}
      </section>

      {/* Section 3: Notes & Contact */}
      <section className="rounded-[14px] border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:p-6">
        <h2 className="text-base font-semibold text-[var(--text-primary)]">
          Contact & Notes
        </h2>
        <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
          Recruiter details and preparation notes.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="contactName"
              className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
            >
              Contact name
            </label>
            <input
              id="contactName"
              name="contactName"
              type="text"
              value={form.contactName}
              onChange={(e) => updateField('contactName', e.target.value)}
              placeholder="e.g. Neha Kapoor"
              className={inputClass(Boolean(mergedErrors.contactName))}
            />
          </div>

          <div>
            <label
              htmlFor="contactEmail"
              className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
            >
              Contact email
            </label>
            <input
              id="contactEmail"
              name="contactEmail"
              type="email"
              value={form.contactEmail}
              onChange={(e) => updateField('contactEmail', e.target.value)}
              placeholder="recruiter@company.example"
              aria-invalid={Boolean(mergedErrors.contactEmail)}
              aria-describedby={
                mergedErrors.contactEmail ? 'contactEmail-error' : undefined
              }
              className={inputClass(Boolean(mergedErrors.contactEmail))}
            />
            {mergedErrors.contactEmail && (
              <p
                id="contactEmail-error"
                className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {mergedErrors.contactEmail}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="notes"
                className="block text-sm font-medium text-[var(--text-primary)]"
              >
                Notes
              </label>
              <span className="text-xs text-[var(--text-secondary)]">
                {form.notes.length}/1000
              </span>
            </div>
            <textarea
              id="notes"
              name="notes"
              rows={4}
              maxLength={1000}
              value={form.notes}
              onChange={(e) => updateField('notes', e.target.value)}
              placeholder="Interview stages, links to portfolio, or next actions..."
              aria-invalid={Boolean(mergedErrors.notes)}
              aria-describedby={mergedErrors.notes ? 'notes-error' : undefined}
              className={`${inputClass(Boolean(mergedErrors.notes))} min-h-[104px] py-2.5`}
            />
            {mergedErrors.notes && (
              <p
                id="notes-error"
                className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {mergedErrors.notes}
              </p>
            )}
          </div>
        </div>
      </section>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="inline-flex min-h-[44px] items-center justify-center rounded-[9px] border border-[var(--border-color)] bg-[var(--bg-surface)] px-5 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex min-h-[44px] items-center justify-center rounded-[9px] bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-hover)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:ring-offset-2 disabled:opacity-50"
        >
          {isSubmitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  )
}
