import { beforeEach, describe, expect, it } from 'vitest'
import { STORAGE_KEY } from '../../lib/constants'
import { InternshipService } from '../internshipService'
import { LocalRepository } from '../localRepository'

class MemoryStorage implements Storage {
  private store = new Map<string, string>()

  get length(): number {
    return this.store.size
  }

  clear(): void {
    this.store.clear()
  }

  getItem(key: string): string | null {
    return this.store.get(key) ?? null
  }

  key(index: number): string | null {
    return Array.from(this.store.keys())[index] ?? null
  }

  removeItem(key: string): void {
    this.store.delete(key)
  }

  setItem(key: string, value: string): void {
    this.store.set(key, value)
  }
}

describe('InternshipService', () => {
  let storage: MemoryStorage
  let service: InternshipService

  beforeEach(() => {
    storage = new MemoryStorage()
    service = new InternshipService(new LocalRepository(STORAGE_KEY, storage))
  })

  it('creates a valid internship record and persists it in versioned envelope', async () => {
    const res = await service.create({
      companyName: 'Northstar Labs',
      roleTitle: 'Frontend Developer Intern',
      status: 'applied',
      location: 'Gurugram',
      workMode: 'hybrid',
      sourceUrl: 'https://example.com/jobs/123',
      stipendAmount: 12000,
      stipendCurrency: 'INR',
      applicationDate: '2026-12-18',
      deadline: '2026-12-30',
      notes: 'Applied via careers page.',
      contactName: 'Aarav',
      contactEmail: 'aarav@example.com',
    })

    expect(res.success).toBe(true)
    if (!res.success) return

    expect(res.data.id).toBeTruthy()
    expect(res.data.createdAt).toBeTruthy()
    expect(res.data.updatedAt).toBeTruthy()

    const raw = storage.getItem(STORAGE_KEY)
    expect(raw).toBeTruthy()
    const parsed = JSON.parse(raw!)
    expect(parsed.version).toBe(1)
    expect(parsed.records).toHaveLength(1)

    const fetched = await service.getById(res.data.id)
    expect(fetched.success).toBe(true)
    if (fetched.success) {
      expect(fetched.data.companyName).toBe('Northstar Labs')
    }
  })

  it('rejects blank company or role with field-level VALIDATION_ERROR and does not save', async () => {
    const res = await service.create({
      companyName: ' ',
      roleTitle: '',
      status: 'saved',
    })

    expect(res.success).toBe(false)
    if (res.success) return

    expect(res.error.code).toBe('VALIDATION_ERROR')
    expect(res.error.fields?.companyName).toBeTruthy()
    expect(res.error.fields?.roleTitle).toBeTruthy()
    expect(storage.getItem(STORAGE_KEY)).toBeNull()
  })

  it('requires confirmation if deadline precedes applicationDate', async () => {
    const blocked = await service.create({
      companyName: 'PixelForge',
      roleTitle: 'UI Intern',
      status: 'applied',
      applicationDate: '2026-12-20',
      deadline: '2026-12-10',
    })

    expect(blocked.success).toBe(false)
    if (!blocked.success) {
      expect(blocked.error.code).toBe('VALIDATION_ERROR')
      expect(blocked.error.fields?.deadline).toBeTruthy()
    }

    const confirmed = await service.create({
      companyName: 'PixelForge',
      roleTitle: 'UI Intern',
      status: 'applied',
      applicationDate: '2026-12-20',
      deadline: '2026-12-10',
      confirmPastDeadline: true,
    })
    expect(confirmed.success).toBe(true)
  })

  it('updates a record, preserves other fields, and advances updatedAt', async () => {
    const created = await service.create({
      companyName: 'CloudNest',
      roleTitle: 'Backend Intern',
      status: 'saved',
      location: 'Hyderabad',
    })
    expect(created.success).toBe(true)
    if (!created.success) return

    await new Promise((r) => setTimeout(r, 5))

    const updated = await service.update(created.data.id, {
      status: 'interview',
    })
    expect(updated.success).toBe(true)
    if (!updated.success) return

    expect(updated.data.status).toBe('interview')
    expect(updated.data.companyName).toBe('CloudNest')
    expect(updated.data.location).toBe('Hyderabad')
    expect(updated.data.updatedAt >= created.data.updatedAt).toBe(true)
  })

  it('deletes a record and returns NOT_FOUND afterwards', async () => {
    const created = await service.create({
      companyName: 'OrbitWorks',
      roleTitle: 'QA Intern',
      status: 'offer',
    })
    expect(created.success).toBe(true)
    if (!created.success) return

    const del = await service.remove(created.data.id)
    expect(del.success).toBe(true)

    const missing = await service.getById(created.data.id)
    expect(missing.success).toBe(false)
    if (!missing.success) {
      expect(missing.error.code).toBe('NOT_FOUND')
    }
  })

  it('searches case-insensitively, filters by status, sorts by deadline, and clamps pagination', async () => {
    await service.seedDemoData()

    const searchRes = await service.list({ q: 'northstar' })
    expect(searchRes.success).toBe(true)
    if (searchRes.success) {
      expect(searchRes.data.length).toBe(1)
      expect(searchRes.data[0].companyName).toBe('Northstar Labs')
    }

    const filterSortRes = await service.list({
      status: 'interview',
      sortBy: 'deadline',
      order: 'asc',
      page: 1,
      limit: 1,
    })
    expect(filterSortRes.success).toBe(true)
    if (filterSortRes.success) {
      expect(filterSortRes.meta.total).toBe(2)
      expect(filterSortRes.meta.totalPages).toBe(2)
      expect(filterSortRes.data).toHaveLength(1)
      expect(filterSortRes.data[0].companyName).toBe('PixelForge')
    }

    // Requesting page beyond totalPages clamps to last valid page
    const clamped = await service.list({
      status: 'interview',
      page: 99,
      limit: 1,
    })
    expect(clamped.success).toBe(true)
    if (clamped.success) {
      expect(clamped.meta.page).toBe(2)
    }
  })

  it('returns CORRUPTED_STORAGE without overwriting malformed localStorage data', async () => {
    storage.setItem(STORAGE_KEY, '{not-valid-json')

    const res = await service.list()
    expect(res.success).toBe(false)
    if (!res.success) {
      expect(res.error.code).toBe('CORRUPTED_STORAGE')
    }
    expect(storage.getItem(STORAGE_KEY)).toBe('{not-valid-json')
  })

  it('returns STORAGE_ERROR when localStorage throws on write', async () => {
    const failingStorage: Storage = {
      length: 0,
      clear: () => {},
      getItem: () => null,
      key: () => null,
      removeItem: () => {},
      setItem: () => {
        throw new Error('QuotaExceededError')
      },
    }
    const failingService = new InternshipService(
      new LocalRepository(STORAGE_KEY, failingStorage),
    )

    const res = await failingService.create({
      companyName: 'DataSpring',
      roleTitle: 'Data Analyst Intern',
      status: 'saved',
    })

    expect(res.success).toBe(false)
    if (!res.success) {
      expect(res.error.code).toBe('STORAGE_ERROR')
    }
  })

  it('derives accurate dashboard summary counts from all saved records', async () => {
    await service.seedDemoData()
    const summaryRes = await service.getDashboardSummary()

    expect(summaryRes.success).toBe(true)
    if (!summaryRes.success) return

    expect(summaryRes.data.total).toBe(10)
    expect(summaryRes.data.appliedCount).toBe(2)
    expect(summaryRes.data.interviewCount).toBe(2)
    expect(summaryRes.data.offerCount).toBe(1)
    expect(summaryRes.data.upcomingDeadlines.length).toBeGreaterThan(0)
    expect(summaryRes.data.recentRecords).toHaveLength(5)
  })
})
