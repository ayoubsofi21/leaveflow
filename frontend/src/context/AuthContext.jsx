import {
  createContext,
  useEffect,
  useState,
} from 'react'

import api from '../services/api'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('enaa_user')

    return savedUser
      ? JSON.parse(savedUser)
      : null
  })

  const [loading, setLoading] = useState(true)

  const token = localStorage.getItem('enaa_token')

  useEffect(() => {
    async function loadUser() {
      if (!token) {
        setLoading(false)
        return
      }

      try {
        const response = await api.get('/auth/me')

        setUser(response.data.user)

        localStorage.setItem(
          'enaa_user',
          JSON.stringify(response.data.user)
        )
      } catch {
        localStorage.removeItem('enaa_token')
        localStorage.removeItem('enaa_user')
        setUser(null)
      } finally {
        setLoading(false)
      }
    }

    loadUser()
  }, [token])

  async function login(email, password) {
    const response = await api.post('/auth/login', {
      email,
      password,
    })

    const { token, user } = response.data

    localStorage.setItem('enaa_token', token)
    localStorage.setItem(
      'enaa_user',
      JSON.stringify(user)
    )

    setUser(user)

    return user
  }

  async function logout() {
    try {
      await api.post('/auth/logout')
    } catch {
      // Token may already be invalid.
    }

    localStorage.removeItem('enaa_token')
    localStorage.removeItem('enaa_user')

    setUser(null)
  }

  function hasRole(role) {
    return user?.roles?.includes(role) ?? false
  }

  function hasAnyRole(roles) {
    return roles.some((role) => hasRole(role))
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        hasRole,
        hasAnyRole,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
