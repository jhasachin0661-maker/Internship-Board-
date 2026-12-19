import { useState, type ReactNode } from 'react'
import { NavLink, Link, useNavigate } from 'react-router-dom'
import {
  Briefcase,
  LayoutDashboard,
  Moon,
  Plus,
  Search,
  Settings,
  Sun,
} from 'lucide-react'
import { useTheme } from './ThemeContext'

interface AppShellProps {
  title: string
  subtitle?: string
  children: ReactNode
}

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/internships', label: 'Internships', icon: Briefcase },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export function AppShell({ title, subtitle, children }: AppShellProps) {
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const [quickSearch, setQuickSearch] = useState('')

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = quickSearch.trim()
    if (trimmed) {
      navigate(`/internships?q=${encodeURIComponent(trimmed)}`)
    } else {
      navigate('/internships')
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-[var(--border-color)] lg:bg-[var(--bg-surface)]">
        <div className="flex h-16 items-center gap-2.5 border-b border-[var(--border-color)] px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[var(--accent)] text-white">
            <Briefcase className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <span className="block text-base font-semibold tracking-tight text-[var(--text-primary)]">
              InternshipOS
            </span>
            <span className="block text-[11px] font-medium text-[var(--text-secondary)]">
              Opportunity Tracker
            </span>
          </div>
        </div>

        <nav
          aria-label="Primary navigation"
          className="flex-1 space-y-1 px-3 py-4"
        >
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex min-h-[44px] items-center gap-3 rounded-[9px] px-3 py-2.5 text-sm font-medium transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[var(--accent)] ${
                    isActive
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </nav>

        <div className="border-t border-[var(--border-color)] p-4">
          <div className="rounded-[10px] bg-[var(--bg-subtle)] px-3 py-2.5">
            <p className="text-xs font-medium text-[var(--text-primary)]">
              Local-First Storage
            </p>
            <p className="mt-0.5 text-[11px] leading-snug text-[var(--text-secondary)]">
              Saved in this browser via simulated REST service.
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex min-h-screen flex-col pb-20 lg:pl-64 lg:pb-0">
        {/* Topbar */}
        <header className="sticky top-0 z-20 border-b border-[var(--border-color)] bg-[var(--bg-surface)]/95 backdrop-blur-sm">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <Link
                to="/dashboard"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[var(--accent)] text-white lg:hidden"
                aria-label="InternshipOS Home"
              >
                <Briefcase className="h-4 w-4" aria-hidden="true" />
              </Link>
              <div className="min-w-0">
                <h1 className="truncate text-base font-semibold text-[var(--text-primary)] sm:text-lg">
                  {title}
                </h1>
                {subtitle && (
                  <p className="hidden truncate text-xs text-[var(--text-secondary)] sm:block">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <form
                onSubmit={handleQuickSearch}
                className="relative hidden md:block"
              >
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={quickSearch}
                  onChange={(e) => setQuickSearch(e.target.value)}
                  placeholder="Search company or role..."
                  aria-label="Quick search internships"
                  className="h-9 w-56 rounded-[9px] border border-[var(--border-color)] bg-[var(--bg-primary)] pr-3 pl-9 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20"
                />
              </form>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label={
                  theme === 'dark'
                    ? 'Switch to light mode'
                    : 'Switch to dark mode'
                }
                title={
                  theme === 'dark'
                    ? 'Switch to light mode'
                    : 'Switch to dark mode'
                }
                className="inline-flex h-10 w-10 items-center justify-center rounded-[9px] border border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition-colors duration-150 hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
              >
                {theme === 'dark' ? (
                  <Sun className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Moon className="h-4 w-4" aria-hidden="true" />
                )}
              </button>

              <Link
                to="/internships/new"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[9px] bg-[var(--accent)] px-3.5 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-[var(--accent-hover)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:ring-offset-2"
              >
                <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Add Internship</span>
                <span className="sm:hidden">Add</span>
              </Link>
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-30 flex h-16 items-center justify-around border-t border-[var(--border-color)] bg-[var(--bg-surface)] px-2 lg:hidden"
      >
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            `flex min-h-[44px] min-w-[64px] flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1 text-[11px] font-medium ${
              isActive
                ? 'text-[var(--accent)]'
                : 'text-[var(--text-secondary)]'
            }`
          }
        >
          <LayoutDashboard className="h-5 w-5" aria-hidden="true" />
          <span>Dashboard</span>
        </NavLink>

        <NavLink
          to="/internships"
          end
          className={({ isActive }) =>
            `flex min-h-[44px] min-w-[64px] flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1 text-[11px] font-medium ${
              isActive
                ? 'text-[var(--accent)]'
                : 'text-[var(--text-secondary)]'
            }`
          }
        >
          <Briefcase className="h-5 w-5" aria-hidden="true" />
          <span>List</span>
        </NavLink>

        <NavLink
          to="/internships/new"
          className={({ isActive }) =>
            `flex min-h-[44px] min-w-[64px] flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1 text-[11px] font-medium ${
              isActive
                ? 'text-[var(--accent)]'
                : 'text-[var(--text-secondary)]'
            }`
          }
        >
          <Plus className="h-5 w-5" aria-hidden="true" />
          <span>Add</span>
        </NavLink>

        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `flex min-h-[44px] min-w-[64px] flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1 text-[11px] font-medium ${
              isActive
                ? 'text-[var(--accent)]'
                : 'text-[var(--text-secondary)]'
            }`
          }
        >
          <Settings className="h-5 w-5" aria-hidden="true" />
          <span>Settings</span>
        </NavLink>
      </nav>
    </div>
  )
}
