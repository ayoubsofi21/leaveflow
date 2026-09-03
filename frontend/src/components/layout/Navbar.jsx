import { useEffect, useRef, useState } from 'react'
import {
  Bell,
  Check,
  ChevronDown,
  Menu,
  Moon,
  Sun,
  User,
} from 'lucide-react'

import { useAuth } from '../../hooks/useAuth'
import { leaveService } from '../../services/leaveService'

function Navbar({ onMobileMenu }) {
  const { user, logout } = useAuth()

  const [notifications, setNotifications] = useState([])
  const [showNotifications, setShowNotifications] = useState(false)
  const [showProfile, setShowProfile] = useState(false)
  const [darkMode, setDarkMode] = useState(
    localStorage.getItem('enaa_theme') === 'dark'
  )

  const notificationRef = useRef(null)
  const profileRef = useRef(null)

  const roles =
    user?.roles?.map((role) =>
      typeof role === 'string' ? role : role.name
    ) || []

  const role = roles[0] || 'employee'

  const roleLabels = {
    employee: 'Employé',
    trainer: 'Formateur',
    manager: 'Manager',
    hr: 'Ressources Humaines',
    admin: 'Administrateur',
  }

  useEffect(() => {
    loadNotifications()
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
    localStorage.setItem('enaa_theme', darkMode ? 'dark' : 'light')
  }, [darkMode])

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setShowNotifications(false)
      }

      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setShowProfile(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  async function loadNotifications() {
    try {
      const response = await leaveService.getUnreadNotifications()

      const data =
        response.data?.data ||
        response.data ||
        []

      setNotifications(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('Erreur notifications:', error)
    }
  }

  async function markAsRead(id) {
    try {
      await leaveService.markNotificationAsRead(id)

      setNotifications((current) =>
        current.filter((notification) => notification.id !== id)
      )
    } catch (error) {
      console.error(error)
    }
  }

  async function markAllAsRead() {
    try {
      await leaveService.markAllNotificationsAsRead()
      setNotifications([])
    } catch (error) {
      console.error(error)
    }
  }

  const initials =
    `${user?.first_name?.[0] || ''}${user?.last_name?.[0] || ''}`.toUpperCase()

  return (
    <header
      className="
        fixed left-0 right-0 top-0 z-30 h-20
        border-b border-slate-200
        bg-white/80 backdrop-blur-xl
        lg:left-[250px]
      "
    >
      <div className="flex h-full items-center justify-between px-4 sm:px-6">
        {/* Mobile */}
        <button
          onClick={onMobileMenu}
          className="
            rounded-xl p-2 text-slate-600
            hover:bg-slate-100 lg:hidden
          "
        >
          <Menu size={22} />
        </button>

        {/* Right */}
        <div className="ml-auto flex items-center gap-2 sm:gap-4">
          {/* Theme */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="
              hidden rounded-xl p-2.5 text-slate-500
              transition hover:bg-slate-100 hover:text-slate-900
              sm:block
            "
          >
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          {/* Notifications */}
          <div ref={notificationRef} className="relative">
            <button
              onClick={() =>
                setShowNotifications(!showNotifications)
              }
              className="
                relative rounded-xl p-2.5 text-slate-500
                transition hover:bg-slate-100 hover:text-slate-900
              "
            >
              <Bell size={20} />

              {notifications.length > 0 && (
                <span
                  className="
                    absolute right-1 top-1 flex h-4 min-w-4
                    items-center justify-center rounded-full
                    bg-red-500 px-1 text-[10px] font-bold text-white
                  "
                >
                  {notifications.length > 9
                    ? '9+'
                    : notifications.length}
                </span>
              )}
            </button>

            {showNotifications && (
              <div
                className="
                  absolute right-0 top-14 w-80 overflow-hidden
                  rounded-2xl border border-slate-200
                  bg-white shadow-2xl
                "
              >
                <div className="flex items-center justify-between border-b border-slate-100 p-4">
                  <div>
                    <h3 className="font-semibold text-slate-900">
                      Notifications
                    </h3>
                    <p className="text-xs text-slate-500">
                      {notifications.length} non lue(s)
                    </p>
                  </div>

                  {notifications.length > 0 && (
                    <button
                      onClick={markAllAsRead}
                      className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
                    >
                      Tout lire
                    </button>
                  )}
                </div>

                <div className="max-h-80 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-8 text-center">
                      <Bell
                        size={28}
                        className="mx-auto mb-2 text-slate-300"
                      />
                      <p className="text-sm text-slate-500">
                        Aucune nouvelle notification
                      </p>
                    </div>
                  ) : (
                    notifications.map((notification) => (
                      <div
                        key={notification.id}
                        className="
                          border-b border-slate-100 p-4
                          transition hover:bg-slate-50
                        "
                      >
                        <div className="flex gap-3">
                          <div className="mt-1 rounded-full bg-indigo-50 p-2 text-indigo-600">
                            <Bell size={15} />
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-slate-800">
                              {notification.data?.message ||
                                'Nouvelle notification'}
                            </p>

                            <button
                              onClick={() =>
                                markAsRead(notification.id)
                              }
                              className="mt-2 flex items-center gap-1 text-xs text-indigo-600"
                            >
                              <Check size={13} />
                              Marquer comme lue
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Profile */}
          <div ref={profileRef} className="relative">
            <button
              onClick={() => setShowProfile(!showProfile)}
              className="flex items-center gap-3 rounded-xl p-1.5 transition hover:bg-slate-100"
            >
              <div
                className="
                  flex h-10 w-10 items-center justify-center
                  rounded-full border-2 border-indigo-500
                  bg-indigo-100 text-sm font-bold text-indigo-700
                "
              >
                {initials || <User size={18} />}
              </div>

              <div className="hidden text-left md:block">
                <p className="text-sm font-semibold text-slate-900">
                  {user?.first_name} {user?.last_name}
                </p>

                <p className="text-xs text-slate-500">
                  {roleLabels[role] || role}
                </p>
              </div>

              <ChevronDown
                size={16}
                className="hidden text-slate-400 md:block"
              />
            </button>

            {showProfile && (
              <div
                className="
                  absolute right-0 top-14 w-60
                  rounded-2xl border border-slate-200
                  bg-white p-2 shadow-2xl
                "
              >
                <div className="border-b border-slate-100 px-3 py-3">
                  <p className="font-semibold text-slate-900">
                    {user?.first_name} {user?.last_name}
                  </p>

                  <p className="mt-1 truncate text-xs text-slate-500">
                    {user?.email}
                  </p>
                </div>

                <button
                  onClick={logout}
                  className="
                    mt-2 w-full rounded-xl px-3 py-2.5
                    text-left text-sm font-medium
                    text-red-600 hover:bg-red-50
                  "
                >
                  Déconnexion
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

export default Navbar