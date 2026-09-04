import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from 'react-router-dom'

import { AuthProvider } from './context/AuthContext'

import LoginPage from './pages/auth/LoginPage'
import DashboardPage from './pages/employee/DashboardPage'

import ProtectedRoute from './components/layout/ProtectedRoute'
import AppLayout from './components/layout/AppLayout'
import NewRequestPage from './pages/employee/NewRequestPage'
import MyRequestsPage from './pages/employee/MyRequestsPage'
import ApprovalsPage from './pages/manager/ApprovalsPage'
import HRDashboardPage from './pages/hr/HRDashboardPage'
import CalendarPage from './pages/hr/CalendarPage'
import ReportsPage from './pages/hr/ReportsPage'
function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route
            path="/login"
            element={<LoginPage />}
          />

          <Route element={<ProtectedRoute />}>
            <Route
              path="/dashboard"
              element={
                <AppLayout>
                  <DashboardPage />
                </AppLayout>
              }
            />
          </Route>

          <Route
            path="/"
            element={<Navigate to="/dashboard" replace />}
          />

          <Route
            path="*"
            element={<Navigate to="/dashboard" replace />}
          />
            <Route element={<ProtectedRoute />}>
              <Route
                path="/requests/new"
                element={
                  <AppLayout>
                    <NewRequestPage />
                  </AppLayout>
                }
              />
              <Route
                path="/requests"
                element={
                  <AppLayout>
                    <MyRequestsPage />
                  </AppLayout>
                }
              />
            </Route>
            <Route
                element={
                  <ProtectedRoute roles={['manager']} />
                }
              >
                <Route
                  path="/manager"
                  element={
                    <AppLayout>
                      <ApprovalsPage />
                    </AppLayout>
                  }
                />
              </Route>
              <Route
                element={
                  <ProtectedRoute roles={['hr', 'admin']} />
                }
              >
                <Route
                  path="/hr"
                  element={
                    <AppLayout>
                      <HRDashboardPage />
                    </AppLayout>
                  }
                />
              </Route>
                <Route
                  element={<ProtectedRoute roles={['hr', 'admin']} />}
                >
                  <Route
                    path="/hr/calendar"
                    element={
                      <AppLayout>
                        <CalendarPage />
                      </AppLayout>
                    }
                  />
                  <Route
                    path="/hr/reports"
                    element={
                      <AppLayout>
                        <ReportsPage />
                      </AppLayout>
                    }
                  />
                </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App