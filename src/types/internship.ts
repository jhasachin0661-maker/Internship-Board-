export type InternshipStatus =
  | 'saved'
  | 'applied'
  | 'assessment'
  | 'interview'
  | 'offer'
  | 'rejected'
  | 'withdrawn'

export type WorkMode = 'onsite' | 'hybrid' | 'remote' | 'unspecified'

export type StipendCurrency = 'INR' | 'USD' | 'EUR'

export interface Internship {
  id: string
  companyName: string
  roleTitle: string
  status: InternshipStatus
  location: string
  workMode: WorkMode
  sourceUrl: string | null
  stipendAmount: number | null
  stipendCurrency: StipendCurrency
  applicationDate: string | null
  deadline: string | null
  notes: string
  contactName: string
  contactEmail: string | null
  createdAt: string
  updatedAt: string
}

export interface CreateInternshipInput {
  companyName: string
  roleTitle: string
  status: InternshipStatus
  location?: string
  workMode?: WorkMode
  sourceUrl?: string | null
  stipendAmount?: number | null
  stipendCurrency?: StipendCurrency
  applicationDate?: string | null
  deadline?: string | null
  notes?: string
  contactName?: string
  contactEmail?: string | null
  confirmPastDeadline?: boolean
}

export type UpdateInternshipInput = Partial<CreateInternshipInput>

export type SortField =
  | 'companyName'
  | 'roleTitle'
  | 'status'
  | 'applicationDate'
  | 'deadline'
  | 'updatedAt'

export type SortOrder = 'asc' | 'desc'

export interface ListInternshipsParams {
  page?: number
  limit?: number
  q?: string
  status?: InternshipStatus | 'all'
  sortBy?: SortField
  order?: SortOrder
}

export interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

export type ServiceErrorCode =
  | 'VALIDATION_ERROR'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'STORAGE_ERROR'
  | 'CORRUPTED_STORAGE'
  | 'UNKNOWN_ERROR'

export interface ServiceError {
  code: ServiceErrorCode
  message: string
  fields?: Record<string, string>
}

export type ServiceResult<T, M = Record<string, never>> =
  | {
      success: true
      data: T
      meta: M
    }
  | {
      success: false
      error: ServiceError
    }

export interface StorageEnvelope {
  version: 1
  records: Internship[]
}

export interface DashboardSummary {
  total: number
  appliedCount: number
  interviewCount: number
  offerCount: number
  statusCounts: Record<InternshipStatus, number>
  upcomingDeadlines: Internship[]
  recentRecords: Internship[]
}
