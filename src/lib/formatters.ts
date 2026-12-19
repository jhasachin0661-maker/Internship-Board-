import { CURRENCY_SYMBOLS } from './constants'
import type { Internship, StipendCurrency } from '../types/internship'

export function formatDate(dateStr: string | null): string {
  if (!dateStr) return '—'
  const parsed = new Date(
    dateStr.includes('T') ? dateStr : `${dateStr}T00:00:00`,
  )
  if (Number.isNaN(parsed.getTime())) return '—'
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(parsed)
}

export function getDeadlineDiffDays(
  deadline: string | null,
  referenceDate: Date = new Date(),
): number | null {
  if (!deadline) return null
  const [y, m, d] = deadline.split('-').map(Number)
  if (!y || !m || !d) return null
  const targetUtc = Date.UTC(y, m - 1, d)
  const refUtc = Date.UTC(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate(),
  )
  return Math.round((targetUtc - refUtc) / (1000 * 60 * 60 * 24))
}

export function formatRelativeDeadline(
  deadline: string | null,
  referenceDate: Date = new Date(),
): string | null {
  const diff = getDeadlineDiffDays(deadline, referenceDate)
  if (diff === null) return null
  if (diff === 0) return 'Due today'
  if (diff === 1) return 'Due tomorrow'
  if (diff > 1) return `In ${diff} days`
  if (diff === -1) return '1 day overdue'
  return `${Math.abs(diff)} days overdue`
}

export function formatStipend(
  amount: number | null,
  currency: StipendCurrency,
): string {
  if (amount === null || Number.isNaN(amount)) return 'Not listed'
  const symbol = CURRENCY_SYMBOLS[currency] ?? ''
  const locale = currency === 'INR' ? 'en-IN' : 'en-US'
  return `${symbol}${new Intl.NumberFormat(locale).format(amount)}`
}

function escapeCsvCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`
  }
  return value
}

export function internshipsToCsv(records: Internship[]): string {
  const headers = [
    'ID',
    'Company',
    'Role',
    'Status',
    'Location',
    'Work Mode',
    'Stipend',
    'Currency',
    'Application Date',
    'Deadline',
    'Contact Name',
    'Contact Email',
    'Source URL',
    'Notes',
    'Updated At',
  ]

  const rows = records.map((r) => [
    r.id,
    r.companyName,
    r.roleTitle,
    r.status,
    r.location,
    r.workMode,
    r.stipendAmount !== null ? String(r.stipendAmount) : '',
    r.stipendCurrency,
    r.applicationDate ?? '',
    r.deadline ?? '',
    r.contactName,
    r.contactEmail ?? '',
    r.sourceUrl ?? '',
    r.notes,
    r.updatedAt,
  ])

  return [headers, ...rows]
    .map((row) => row.map((cell) => escapeCsvCell(cell)).join(','))
    .join('\r\n')
}
