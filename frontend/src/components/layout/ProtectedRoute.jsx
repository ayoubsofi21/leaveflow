import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

function ProtectedRoute({ roles = [] }) {
  const { user, isAuthenticated, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-indigo-600" />
          <p className="text-sm text-slate-500">Chargement...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (roles.length > 0) {
    const userRoles = user?.roles?.map((role) =>
      typeof role === 'string' ? role : role.name
    ) || []

    const hasRole = roles.some((role) => userRoles.includes(role))

    if (!hasRole) {
      return <Navigate to={getHomePath(userRoles)} replace />
    }
  }

  return <Outlet />
}

function getHomePath(roles) {
  if (roles.includes('admin')) return '/admin'
  if (roles.includes('hr')) return '/hr'
  if (roles.includes('manager')) return '/manager'
  return '/dashboard'
}

export default ProtectedRoute