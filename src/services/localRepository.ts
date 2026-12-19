import { STORAGE_KEY } from '../lib/constants'
import { storageEnvelopeSchema } from '../lib/validation'
import type { Internship, StorageEnvelope } from '../types/internship'

export class CorruptedStorageError extends Error {
  constructor(message = 'Stored internship data is corrupted or unreadable.') {
    super(message)
    this.name = 'CorruptedStorageError'
  }
}

export class StorageAccessError extends Error {
  constructor(
    message = 'Browser storage is unavailable or has exceeded its quota.',
  ) {
    super(message)
    this.name = 'StorageAccessError'
  }
}

export interface InternshipRepository {
  readAll(): Promise<Internship[]>
  writeAll(records: Internship[]): Promise<void>
  getById(id: string): Promise<Internship | null>
  create(record: Internship): Promise<Internship>
  update(id: string, merged: Internship): Promise<Internship | null>
  remove(id: string): Promise<boolean>
  clear(): Promise<void>
}

export class LocalRepository implements InternshipRepository {
  private readonly storageKey: string
  private readonly storage: Storage | null

  constructor(
    storageKey: string = STORAGE_KEY,
    storage: Storage | null = typeof window !== 'undefined'
      ? window.localStorage
      : null,
  ) {
    this.storageKey = storageKey
    this.storage = storage
  }

  private getStorage(): Storage {
    if (!this.storage) {
      throw new StorageAccessError('Browser localStorage is not available.')
    }
    return this.storage
  }

  async readAll(): Promise<Internship[]> {
    const storage = this.getStorage()
    let raw: string | null
    try {
      raw = storage.getItem(this.storageKey)
    } catch {
      throw new StorageAccessError('Unable to read from browser localStorage.')
    }

    if (raw === null) {
      return []
    }

    let parsed: unknown
    try {
      parsed = JSON.parse(raw)
    } catch {
      throw new CorruptedStorageError(
        'Saved internship JSON is malformed. Reset or clear storage to recover.',
      )
    }

    const validated = storageEnvelopeSchema.safeParse(parsed)
    if (!validated.success) {
      throw new CorruptedStorageError(
        'Saved internship data does not match the expected v1 schema.',
      )
    }

    return validated.data.records
  }

  async writeAll(records: Internship[]): Promise<void> {
    const storage = this.getStorage()
    const envelope: StorageEnvelope = {
      version: 1,
      records,
    }
    try {
      storage.setItem(this.storageKey, JSON.stringify(envelope))
    } catch {
      throw new StorageAccessError(
        'Could not save changes to browser storage. Storage may be full or restricted.',
      )
    }
  }

  async getById(id: string): Promise<Internship | null> {
    const records = await this.readAll()
    return records.find((item) => item.id === id) ?? null
  }

  async create(record: Internship): Promise<Internship> {
    const records = await this.readAll()
    const next = [record, ...records]
    await this.writeAll(next)
    return record
  }

  async update(id: string, merged: Internship): Promise<Internship | null> {
    const records = await this.readAll()
    const index = records.findIndex((item) => item.id === id)
    if (index === -1) return null
    const next = [...records]
    next[index] = merged
    await this.writeAll(next)
    return merged
  }

  async remove(id: string): Promise<boolean> {
    const records = await this.readAll()
    const next = records.filter((item) => item.id !== id)
    if (next.length === records.length) return false
    await this.writeAll(next)
    return true
  }

  async clear(): Promise<void> {
    const storage = this.getStorage()
    try {
      storage.removeItem(this.storageKey)
    } catch {
      throw new StorageAccessError('Unable to clear browser localStorage.')
    }
  }
}
