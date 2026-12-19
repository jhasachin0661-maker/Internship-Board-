import type {
  InternshipStatus,
  SortField,
  StipendCurrency,
  WorkMode,
} from '../types/internship'

export const STORAGE_KEY = 'internshipos:v1:internships'
export const THEME_STORAGE_KEY = 'internshipos:v1:theme'

export const DEFAULT_PAGE_SIZE = 10
export const MAX_PAGE_SIZE = 50

export const INTERNSHIP_STATUSES: readonly InternshipStatus[] = [
  'saved',
  'applied',
  'assessment',
  'interview',
  'offer',
  'rejected',
  'withdrawn',
] as const

export const STATUS_LABELS: Record<InternshipStatus, string> = {
  saved: 'Saved',
  applied: 'Applied',
  assessment: 'Assessment',
  interview: 'Interview',
  offer: 'Offer',
  rejected: 'Rejected',
  withdrawn: 'Withdrawn',
}

export const STATUS_BADGE_CLASSES: Record<InternshipStatus, string> = {
  saved:
    'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  applied:
    'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800',
  assessment:
    'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
  interview:
    'bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800',
  offer:
    'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
  rejected:
    'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800',
  withdrawn:
    'bg-zinc-100 text-zinc-600 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-700',
}

export const WORK_MODES: readonly WorkMode[] = [
  'onsite',
  'hybrid',
  'remote',
  'unspecified',
] as const

export const WORK_MODE_LABELS: Record<WorkMode, string> = {
  onsite: 'Onsite',
  hybrid: 'Hybrid',
  remote: 'Remote',
  unspecified: 'Unspecified',
}

export const STIPEND_CURRENCIES: readonly StipendCurrency[] = [
  'INR',
  'USD',
  'EUR',
] as const

export const CURRENCY_SYMBOLS: Record<StipendCurrency, string> = {
  INR: '₹',
  USD: '$',
  EUR: '€',
}

export const ALLOWED_SORT_FIELDS: readonly SortField[] = [
  'updatedAt',
  'deadline',
  'applicationDate',
  'companyName',
  'roleTitle',
  'status',
] as const

export const SORT_FIELD_LABELS: Record<SortField, string> = {
  updatedAt: 'Recently updated',
  deadline: 'Deadline',
  applicationDate: 'Application date',
  companyName: 'Company name',
  roleTitle: 'Role title',
  status: 'Status',
}
