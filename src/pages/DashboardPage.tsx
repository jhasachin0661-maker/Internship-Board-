import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Award,
  Briefcase,
  Database,
  Plus,
  Send,
  Users,
} from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { MetricCard } from '../components/dashboard/MetricCard'
import { StatusDistribution } from '../components/dashboard/StatusDistribution'
import { DeadlineList } from '../components/dashboard/DeadlineList'
import { RecentActivityList } from '../components/dashboard/RecentActivityList'
import { EmptyState } from '../components/ui/EmptyState'
import { ErrorState } from '../components/ui/ErrorState'
import { Skeleton } from '../components/ui/Skeleton'
import { StorageRecoveryBanner } from '../components/ui/StorageRecoveryBanner'
import { useToast } from '../components/ui/ToastProvider'
import { internshipService } from '../services/internshipService'
import type { DashboardSummary, ServiceError } from '../types/internship'

export function DashboardPage() {
  const { showToast } = useToast()
  const [summary, setSummary] = useState<DashboardSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<ServiceError | null>(null)
  const [seeding, setSeeding] = useState(false)

  const loadSummary = useCallback(async () => {
    setLoading(true)
    setError(null)
    const res = await internshipService.getDashboardSummary()
    if (res.success) {
      setSummary(res.data)
    } else {
      setError(res.error)
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    void loadSummary()
  }, [loadSummary])

  const handleSeedDemo = async () => {
    setSeeding(true)
    const res = await internshipService.seedDemoData()
    setSeeding(false)
    if (res.success) {
      showToast('Loaded 10 demo internship records.', 'success')
      void loadSummary()
    } else {
      showToast(res.error.message, 'error')
    }
  }

  const handleClearCorrupted = async () => {
    setSeeding(true)
    const res = await internshipService.clearAll()
    setSeeding(false)
    if (res.success) {
      showToast('Cleared unreadable storage data.', 'info')
      void loadSummary()
    } else {
      showToast(res.error.message, 'error')
    }
  }

  return (
    <AppShell
      title="Dashboard"
      subtitle="Keep every internship opportunity organised, track its status, and know what needs attention next."
    >
      {loading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full rounded-[14px]" />
            ))}
          </div>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Skeleton className="h-64 w-full rounded-[14px]" />
            <Skeleton className="h-64 w-full rounded-[14px]" />
          </div>
        </div>
      ) : error?.code === 'CORRUPTED_STORAGE' ? (
        <StorageRecoveryBanner
          message={error.message}
          onRestoreDemo={handleSeedDemo}
          onClearStorage={handleClearCorrupted}
          isBusy={seeding}
        />
      ) : error ? (
        <ErrorState
          title="Unable to load dashboard"
          message={error.message}
          actions={
            <button
              type="button"
              onClick={() => void loadSummary()}
              className="inline-flex min-h-[40px] items-center rounded-[9px] bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
            >
              Retry
            </button>
          }
        />
      ) : !summary || summary.total === 0 ? (
        <EmptyState
          title="Your internship workspace is empty"
          description="Track companies, roles, application dates, deadlines, stipends, and recruiter contacts in one searchable workspace."
          primaryAction={
            <Link
              to="/internships/new"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[9px] bg-[var(--accent)] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-hover)]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Internship</span>
            </Link>
          }
          secondaryAction={
            <button
              type="button"
              onClick={handleSeedDemo}
              disabled={seeding}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[9px] border border-[var(--border-color)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)] disabled:opacity-50"
            >
              <Database className="h-4 w-4" aria-hidden="true" />
              <span>{seeding ? 'Loading...' : 'Load Demo Data'}</span>
            </button>
          }
        />
      ) : (
        <div className="space-y-6">
          {/* 4 Compact Metric Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <MetricCard
              label="Total Tracked"
              value={summary.total}
              hint="All saved opportunities"
              icon={<Briefcase className="h-4 w-4" aria-hidden="true" />}
            />
            <MetricCard
              label="Applied"
              value={summary.appliedCount}
              hint="Awaiting review"
              icon={<Send className="h-4 w-4" aria-hidden="true" />}
            />
            <MetricCard
              label="Interviews"
              value={summary.interviewCount}
              hint="Active interview rounds"
              icon={<Users className="h-4 w-4" aria-hidden="true" />}
            />
            <MetricCard
              label="Offers"
              value={summary.offerCount}
              hint="Offers received"
              icon={<Award className="h-4 w-4" aria-hidden="true" />}
            />
          </div>

          <StatusDistribution
            total={summary.total}
            statusCounts={summary.statusCounts}
          />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <DeadlineList records={summary.upcomingDeadlines} />
            <RecentActivityList records={summary.recentRecords} />
          </div>
        </div>
      )}
    </AppShell>
  )
}
