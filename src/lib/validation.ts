import { z } from 'zod'
import {
  INTERNSHIP_STATUSES,
  STIPEND_CURRENCIES,
  WORK_MODES,
} from './constants'

export const internshipStatusSchema = z.enum(INTERNSHIP_STATUSES)
export const workModeSchema = z.enum(WORK_MODES)
export const stipendCurrencySchema = z.enum(STIPEND_CURRENCIES)

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/

export function isValidIsoDate(value: string): boolean {
  if (!ISO_DATE_RE.test(value)) return false
  const [y, m, d] = value.split('-').map(Number)
  const date = new Date(Date.UTC(y, m - 1, d))
  return (
    date.getUTCFullYear() === y &&
    date.getUTCMonth() === m - 1 &&
    date.getUTCDate() === d
  )
}

const optionalDateSchema = z
  .union([z.string(), z.null(), z.undefined()])
  .transform((val) => {
    if (val === undefined || val === null) return null
    const trimmed = val.trim()
    return trimmed === '' ? null : trimmed
  })
  .refine((val) => val === null || isValidIsoDate(val), {
    message: 'Enter a valid date in YYYY-MM-DD format.',
  })

const optionalUrlSchema = z
  .union([z.string(), z.null(), z.undefined()])
  .transform((val) => {
    if (val === undefined || val === null) return null
    const trimmed = val.trim()
    return trimmed === '' ? null : trimmed
  })
  .refine(
    (val) => {
      if (val === null) return true
      try {
        const parsed = new URL(val)
        return parsed.protocol === 'http:' || parsed.protocol === 'https:'
      } catch {
        return false
      }
    },
    { message: 'Enter a valid http:// or https:// URL.' },
  )

const optionalEmailSchema = z
  .union([z.string(), z.null(), z.undefined()])
  .transform((val) => {
    if (val === undefined || val === null) return null
    const trimmed = val.trim()
    return trimmed === '' ? null : trimmed
  })
  .refine(
    (val) => {
      if (val === null) return true
      return z.string().email().safeParse(val).success
    },
    { message: 'Enter a valid email address.' },
  )

const optionalStipendSchema = z
  .union([z.number(), z.string(), z.null(), z.undefined()])
  .transform((val) => {
    if (val === undefined || val === null || val === '') return null
    if (typeof val === 'number') return val
    const parsed = Number(val)
    return parsed
  })
  .refine((val) => val === null || (Number.isFinite(val) && val >= 0), {
    message: 'Stipend must be a non-negative number.',
  })

const baseInternshipFields = {
  companyName: z
    .string({ error: 'Company name is required.' })
    .trim()
    .min(2, 'Company name must be at least 2 characters.')
    .max(80, 'Company name cannot exceed 80 characters.'),
  roleTitle: z
    .string({ error: 'Role title is required.' })
    .trim()
    .min(2, 'Role title must be at least 2 characters.')
    .max(100, 'Role title cannot exceed 100 characters.'),
  status: internshipStatusSchema,
  location: z
    .string()
    .trim()
    .max(120, 'Location cannot exceed 120 characters.')
    .optional()
    .default(''),
  workMode: workModeSchema.optional().default('unspecified'),
  sourceUrl: optionalUrlSchema.optional().default(null),
  stipendAmount: optionalStipendSchema.optional().default(null),
  stipendCurrency: stipendCurrencySchema.optional().default('INR'),
  applicationDate: optionalDateSchema.optional().default(null),
  deadline: optionalDateSchema.optional().default(null),
  notes: z
    .string()
    .trim()
    .max(1000, 'Notes cannot exceed 1,000 characters.')
    .optional()
    .default(''),
  contactName: z
    .string()
    .trim()
    .max(100, 'Contact name cannot exceed 100 characters.')
    .optional()
    .default(''),
  contactEmail: optionalEmailSchema.optional().default(null),
  confirmPastDeadline: z.boolean().optional().default(false),
}

export const createInternshipSchema = z
  .object(baseInternshipFields)
  .superRefine((data, ctx) => {
    if (
      data.applicationDate &&
      data.deadline &&
      data.deadline < data.applicationDate &&
      !data.confirmPastDeadline
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['deadline'],
        message:
          'Deadline is earlier than application date. Confirm to save anyway.',
      })
    }
  })

export const internshipRecordSchema = z.object({
  id: z.string().min(1),
  companyName: baseInternshipFields.companyName,
  roleTitle: baseInternshipFields.roleTitle,
  status: internshipStatusSchema,
  location: z.string(),
  workMode: workModeSchema,
  sourceUrl: z.string().nullable(),
  stipendAmount: z.number().finite().nonnegative().nullable(),
  stipendCurrency: stipendCurrencySchema,
  applicationDate: z.string().nullable(),
  deadline: z.string().nullable(),
  notes: z.string().max(1000),
  contactName: z.string(),
  contactEmail: z.string().nullable(),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
})

export const storageEnvelopeSchema = z.object({
  version: z.literal(1),
  records: z.array(internshipRecordSchema),
})

export function formatZodErrors(error: z.ZodError): Record<string, string> {
  const fields: Record<string, string> = {}
  for (const issue of error.issues) {
    const key = issue.path[0] ? String(issue.path[0]) : 'form'
    if (!fields[key]) {
      fields[key] = issue.message
    }
  }
  return fields
}
