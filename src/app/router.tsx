import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { DashboardPage } from '../pages/DashboardPage'
import { InternshipDetailPage } from '../pages/InternshipDetailPage'
import { InternshipEditPage } from '../pages/InternshipEditPage'
import { InternshipNewPage } from '../pages/InternshipNewPage'
import { InternshipsPage } from '../pages/InternshipsPage'
import { SettingsPage } from '../pages/SettingsPage'

export function AppRouter() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/internships" element={<InternshipsPage />} />
        <Route path="/internships/new" element={<InternshipNewPage />} />
        <Route path="/internships/:id" element={<InternshipDetailPage />} />
        <Route
          path="/internships/:id/edit"
          element={<InternshipEditPage />}
        />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </HashRouter>
  )
}
