import { createSeedInternships } from '../data/seedInternships'
import {
  ALLOWED_SORT_FIELDS,
  DEFAULT_PAGE_SIZE,
  INTERNSHIP_STATUSES,
  MAX_PAGE_SIZE,
} from '../lib/constants'
import {
  createInternshipSchema,
  formatZodErrors,
  internshipRecordSchema,
} from '../lib/validation'
import type {
  CreateInternshipInput,
  DashboardSummary,
  Internship,
  InternshipStatus,
  ListInternshipsParams,
  PaginationMeta,
  ServiceResult,
  SortField,
  SortOrder,
  UpdateInternshipInput,
} from '../types/internship'
import {
  CorruptedStorageError,
  LocalRepository,
  StorageAccessError,
  type InternshipRepository,
} from './localRepository'

function generateId(): string {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return crypto.randomUUID()
  }
  return `int-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

function compareStrings(a: string | null, b: string | null): number {
  if (a === null && b === null) return 0
  if (a === null) return 1
  if (b === null) return -1
  return a.localeCompare(b, undefined, { sensitivity: 'base' })
}

export function queryInternships(
  records: Internship[],
  params: ListInternshipsParams = {},
): { items: Internship[]; meta: PaginationMeta } {
  const rawLimit = params.limit ?? DEFAULT_PAGE_SIZE
  const limit = Math.min(MAX_PAGE_SIZE, Math.max(1, Math.floor(rawLimit)))

  const query = (params.q ?? '').trim().toLowerCase()
  const statusFilter = params.status ?? 'all'
  const sortBy: SortField = ALLOWED_SORT_FIELDS.includes(
    params.sortBy as SortField,
  )
    ? (params.sortBy as SortField)
    : 'updatedAt'
  const order: SortOrder = params.order === 'asc' ? 'asc' : 'desc'

  const filtered = records.filter((item) => {
    if (statusFilter !== 'all' && item.status !== statusFilter) {
      return false
    }
    if (query) {
      const haystack = `${item.companyName} ${item.roleTitle} ${item.location}`.toLowerCase()
      if (!haystack.includes(query)) {
        return false
      }
    }
    return true
  })

  const sorted = [...filtered].sort((a, b) => {
    let cmp = 0
    switch (sortBy) {
      case 'companyName':
        cmp = compareStrings(a.companyName, b.companyName)
        break
      case 'roleTitle':
        cmp = compareStrings(a.roleTitle, b.roleTitle)
        break
      case 'status':
        cmp = compareStrings(a.status, b.status)
        break
      case 'applicationDate':
        cmp = compareStrings(a.applicationDate, b.applicationDate)
        break
      case 'deadline':
        // Null deadlines always sort to the end regardless of direction
        if (a.deadline === null && b.deadline === null) return 0
        if (a.deadline === null) return 1
        if (b.deadline === null) return -1
        cmp = a.deadline.localeCompare(b.deadline)
        break
      case 'updatedAt':
      default:
        cmp = a.updatedAt.localeCompare(b.updatedAt)
        break
    }
    return order === 'asc' ? cmp : -cmp
  })

  const total = sorted.length
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const requestedPage = Math.max(1, Math.floor(params.page ?? 1))
  const page = Math.min(requestedPage, totalPages)
  const start = (page - 1) * limit
  const items = sorted.slice(start, start + limit)

  return {
    items,
    meta: {
      page,
      limit,
      total,
      totalPages,
    },
  }
}

export class InternshipService {
  private readonly repo: InternshipRepository

  constructor(repo: InternshipRepository = new LocalRepository()) {
    this.repo = repo
  }

  private handleError<T>(err: unknown): ServiceResult<T, never> {
    if (err instanceof CorruptedStorageError) {
      return {
        success: false,
        error: {
          code: 'CORRUPTED_STORAGE',
          message: err.message,
        },
      }
    }
    if (err instanceof StorageAccessError) {
      return {
        success: false,
        error: {
          code: 'STORAGE_ERROR',
          message: err.message,
        },
      }
    }
    return {
      success: false,
      error: {
        code: 'UNKNOWN_ERROR',
        message: 'An unexpected error occurred while processing your request.',
      },
    }
  }

  async list(
    params: ListInternshipsParams = {},
  ): Promise<ServiceResult<Internship[], PaginationMeta>> {
    try {
      const records = await this.repo.readAll()
      const { items, meta } = queryInternships(records, params)
      return {
        success: true,
        data: items,
        meta,
      }
    } catch (err) {
      return this.handleError(err)
    }
  }

  async listAll(): Promise<ServiceResult<Internship[]>> {
    try {
      const records = await this.repo.readAll()
      return { success: true, data: records, meta: {} }
    } catch (err) {
      return this.handleError(err)
    }
  }

  async getById(id: string): Promise<ServiceResult<Internship>> {
    try {
      const record = await this.repo.getById(id)
      if (!record) {
        return {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'The requested internship record could not be found.',
          },
        }
      }
      return { success: true, data: record, meta: {} }
    } catch (err) {
      return this.handleError(err)
    }
  }

  async create(
    input: CreateInternshipInput,
  ): Promise<ServiceResult<Internship>> {
    const parsed = createInternshipSchema.safeParse(input)
    if (!parsed.success) {
      return {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Please correct the highlighted fields.',
          fields: formatZodErrors(parsed.error),
        },
      }
    }

    const { confirmPastDeadline: _ignored, ...clean } = parsed.data
    const now = new Date().toISOString()
    const record: Internship = {
      id: generateId(),
      ...clean,
      createdAt: now,
      updatedAt: now,
    }

    try {
      const created = await this.repo.create(record)
      return { success: true, data: created, meta: {} }
    } catch (err) {
      return this.handleError(err)
    }
  }

  async update(
    id: string,
    patch: UpdateInternshipInput,
  ): Promise<ServiceResult<Internship>> {
    try {
      const existing = await this.repo.getById(id)
      if (!existing) {
        return {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Cannot update: internship record not found.',
          },
        }
      }

      const candidate = {
        ...existing,
        ...patch,
        confirmPastDeadline: patch.confirmPastDeadline ?? false,
      }

      const parsed = createInternshipSchema.safeParse(candidate)
      if (!parsed.success) {
        return {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Please correct the highlighted fields.',
            fields: formatZodErrors(parsed.error),
          },
        }
      }

      const { confirmPastDeadline: _ignored, ...clean } = parsed.data
      const merged: Internship = {
        ...existing,
        ...clean,
        id: existing.id,
        createdAt: existing.createdAt,
        updatedAt: new Date().toISOString(),
      }

      const updated = await this.repo.update(id, merged)
      if (!updated) {
        return {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Cannot update: internship record not found.',
          },
        }
      }

      return { success: true, data: updated, meta: {} }
    } catch (err) {
      return this.handleError(err)
    }
  }

  async remove(id: string): Promise<ServiceResult<{ id: string }>> {
    try {
      const removed = await this.repo.remove(id)
      if (!removed) {
        return {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Cannot delete: internship record not found.',
          },
        }
      }
      return { success: true, data: { id }, meta: {} }
    } catch (err) {
      return this.handleError(err)
    }
  }

  async getDashboardSummary(): Promise<ServiceResult<DashboardSummary>> {
    try {
      const records = await this.repo.readAll()

      const statusCounts = INTERNSHIP_STATUSES.reduce(
        (acc, status) => {
          acc[status] = 0
          return acc
        },
        {} as Record<InternshipStatus, number>,
      )

      for (const r of records) {
        statusCounts[r.status] = (statusCounts[r.status] ?? 0) + 1
      }

      const activeStatuses: InternshipStatus[] = [
        'saved',
        'applied',
        'assessment',
        'interview',
        'offer',
      ]

      const upcomingDeadlines = records
        .filter((r) => r.deadline !== null && activeStatuses.includes(r.status))
        .sort((a, b) => (a.deadline ?? '').localeCompare(b.deadline ?? ''))
        .slice(0, 6)

      const recentRecords = [...records]
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
        .slice(0, 5)

      return {
        success: true,
        data: {
          total: records.length,
          appliedCount: statusCounts.applied,
          interviewCount: statusCounts.interview,
          offerCount: statusCounts.offer,
          statusCounts,
          upcomingDeadlines,
          recentRecords,
        },
        meta: {},
      }
    } catch (err) {
      return this.handleError(err)
    }
  }

  async seedDemoData(): Promise<ServiceResult<Internship[]>> {
    try {
      const seed = createSeedInternships()
      await this.repo.writeAll(seed)
      return { success: true, data: seed, meta: {} }
    } catch (err) {
      return this.handleError(err)
    }
  }

  async clearAll(): Promise<ServiceResult<{ cleared: true }>> {
    try {
      await this.repo.clear()
      return { success: true, data: { cleared: true }, meta: {} }
    } catch (err) {
      return this.handleError(err)
    }
  }

  async importRecords(
    jsonText: string,
  ): Promise<ServiceResult<{ count: number }>> {
    let parsed: unknown
    try {
      parsed = JSON.parse(jsonText)
    } catch {
      return {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'The selected file is not valid JSON.',
        },
      }
    }

    const candidateArray = Array.isArray(parsed)
      ? parsed
      : typeof parsed === 'object' &&
          parsed !== null &&
          'records' in parsed &&
          Array.isArray((parsed as { records: unknown }).records)
        ? (parsed as { records: unknown[] }).records
        : null

    if (!candidateArray) {
      return {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message:
            'JSON must be an array of internship records or a v1 backup envelope.',
        },
      }
    }

    const validatedRecords: Internship[] = []
    for (const item of candidateArray) {
      const check = internshipRecordSchema.safeParse(item)
      if (!check.success) {
        return {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'One or more records in the JSON file failed validation.',
          },
        }
      }
      validatedRecords.push(check.data)
    }

    try {
      await this.repo.writeAll(validatedRecords)
      return {
        success: true,
        data: { count: validatedRecords.length },
        meta: {},
      }
    } catch (err) {
      return this.handleError(err)
    }
  }
}

export const internshipService = new InternshipService()
