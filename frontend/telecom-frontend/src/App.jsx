import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import { AuthProvider, useAuth } from './context/AuthContext'
import { ToastProvider }         from './components/ui/Toast'
import AppLayout                 from './components/layout/AppLayout'

import LoginPage         from './pages/LoginPage'
import RegisterPage      from './pages/RegisterPage'
import Dashboard         from './pages/Dashboard'
import ReportIssue       from './pages/ReportIssue'
import MyTickets         from './pages/MyTickets'
import EngineerDashboard from './pages/EngineerDashboard'
import AdminDashboard    from './pages/AdminDashboard'
import AdminTickets      from './pages/AdminTickets'
import AdminNetwork      from './pages/AdminNetwork'
import AdminEngineers    from './pages/AdminEngineers'

function RoleGuard({ allow, children }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (!allow.includes(user.role)) {
    const home = user.role === 'admin' ? '/admin' : user.role === 'engineer' ? '/engineer' : '/dashboard'
    return <Navigate to={home} replace />
  }
  return children
}

function HomeRedirect() {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.role === 'admin')    return <Navigate to="/admin"    replace />
  if (user.role === 'engineer') return <Navigate to="/engineer" replace />
  return <Navigate to="/dashboard" replace />
}

function AppRoutes() {
  const { user } = useAuth()

  return (
    <Routes>
      {/* Public */}
      <Route path="/login"    element={!user ? <LoginPage />    : <HomeRedirect />} />
      <Route path="/register" element={!user ? <RegisterPage /> : <HomeRedirect />} />

      {/* Protected */}
      <Route element={<AppLayout />}>
        {/* Customer */}
        <Route path="/dashboard"  element={<RoleGuard allow={['customer']}><Dashboard /></RoleGuard>} />
        <Route path="/report"     element={<RoleGuard allow={['customer']}><ReportIssue /></RoleGuard>} />
        <Route path="/my-tickets" element={<RoleGuard allow={['customer', 'engineer']}><MyTickets /></RoleGuard>} />

        {/* Engineer */}
        <Route path="/engineer"   element={<RoleGuard allow={['engineer']}><EngineerDashboard /></RoleGuard>} />

        {/* Admin */}
        <Route path="/admin"             element={<RoleGuard allow={['admin']}><AdminDashboard /></RoleGuard>} />
        <Route path="/admin/tickets"     element={<RoleGuard allow={['admin']}><AdminTickets /></RoleGuard>} />
        <Route path="/admin/network"     element={<RoleGuard allow={['admin']}><AdminNetwork /></RoleGuard>} />
        <Route path="/admin/engineers"   element={<RoleGuard allow={['admin']}><AdminEngineers /></RoleGuard>} />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<HomeRedirect />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <AppRoutes />
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
