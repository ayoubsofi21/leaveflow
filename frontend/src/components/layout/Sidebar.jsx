import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import {
  CalendarDays,
  ClipboardCheck,
  FilePlus2,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Users,
} from 'lucide-react'

import { useAuth } from '../../hooks/useAuth'

function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const { user, logout } = useAuth()

  const roles =
    user?.roles?.map((role) =>
      typeof role === 'string' ? role : role.name
    ) || []

  const isEmployee =
    roles.includes('employee') || roles.includes('trainer')

  const isManager = roles.includes('manager')
  const isHr = roles.includes('hr')
  const isAdmin = roles.includes('admin')

  const items = []

  if (isEmployee) {
    items.push(
      {
        label: 'Dashboard',
        path: '/dashboard',
        icon: LayoutDashboard,
      },
      {
        label: 'Nouvelle demande',
        path: '/requests/new',
        icon: FilePlus2,
      },
      {
        label: 'Mes demandes',
        path: '/requests',
        icon: FileText,
      }
    )
  }

  if (isManager) {
    items.push(
      {
        label: 'Dashboard',
        path: '/manager',
        icon: LayoutDashboard,
      },
      {
        label: 'Validations',
        path: '/manager',
        icon: ClipboardCheck,
      },
      {
        label: 'Calendrier',
        path: '/manager/calendar',
        icon: CalendarDays,
      }
    )
  }

  if (isHr) {
    items.push(
      {
        label: 'Dashboard RH',
        path: '/hr',
        icon: LayoutDashboard,
      },
      {
        label: 'Validations',
        path: '/hr',
        icon: ClipboardCheck,
      },
      {
        label: 'Calendrier',
        path: '/hr/calendar',
        icon: CalendarDays,
      },
      {
        label: 'Rapports',
        path: '/hr/reports',
        icon: FileText,
      },
      {
        label: 'Quotas',
        path: '/hr/quotas',
        icon: Users,
      }
    )
  }

  if (isAdmin) {
    items.push({
      label: 'Administration',
      path: '/admin',
      icon: Settings,
    })
  }

  return (
    <aside
      className={`
        fixed left-0 top-0 z-40 hidden h-screen
        border-r border-slate-200 bg-white/90
        backdrop-blur-xl transition-all duration-300
        flex flex-col
        ${collapsed ? 'w-[76px]' : 'w-[250px]'}
      `}
    >
      {/* Logo */}
      <div className="flex h-20 items-center border-b border-slate-200 px-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-lg font-bold text-white shadow-lg shadow-indigo-200">
            E
          </div>

          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate text-base font-bold text-slate-900">
                ENAA-Leave
              </p>
              <p className="text-xs text-slate-500">
                Gestion des congés
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
        {items.map((item) => {
          const Icon = item.icon

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `
                group relative flex items-center gap-3 rounded-xl
                px-3 py-3 text-sm font-medium
                transition-all duration-200
                ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }
                `
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute left-0 top-2 h-8 w-1 rounded-r-full bg-indigo-600" />
                  )}

                  <Icon
                    size={20}
                    strokeWidth={isActive ? 2.5 : 2}
                    className="shrink-0"
                  />

                  {!collapsed && (
                    <span className="truncate">
                      {item.label}
                    </span>
                  )}

                  {collapsed && (
                    <span
                      className="
                        pointer-events-none absolute left-16 z-50
                        whitespace-nowrap rounded-lg bg-slate-900
                        px-3 py-2 text-xs text-white opacity-0
                        shadow-xl transition-opacity
                        group-hover:opacity-100
                      "
                    >
                      {item.label}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          )
        })}
      </nav>

      {/* Bottom */}
      <div className="border-t border-slate-200 p-3">
        <button
          onClick={logout}
          className="
            flex w-full items-center gap-3 rounded-xl
            px-3 py-3 text-sm font-medium text-slate-600
            transition hover:bg-red-50 hover:text-red-600
          "
        >
          <LogOut size={20} />

          {!collapsed && <span>Déconnexion</span>}
        </button>

        <button
          onClick={() => setCollapsed(!collapsed)}
          className="
            mt-2 hidden w-full items-center justify-center
            rounded-xl border border-slate-200 py-2
            text-slate-500 transition hover:bg-slate-50
            lg:flex
          "
        >
          {collapsed ? (
            <PanelLeftOpen size={18} />
          ) : (
            <PanelLeftClose size={18} />
          )}
        </button>
      </div>
    </aside>
  )
}

export default Sidebar