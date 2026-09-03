import { createContext, useEffect, useState } from 'react'
import api from '../services/api'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('enaa_user')

    return savedUser ? JSON.parse(savedUser) : null
  })

  const [loading, setLoading] = useState(true)

  const login = async (email, password) => {
  try {
    const response = await api.post('/auth/login', {
      email: email.trim(),
      password,
    })

    const { user, token } = response.data

    localStorage.setItem('enaa_token', token)
    localStorage.setItem('enaa_user', JSON.stringify(user))

    setUser(user)

    return response.data
  } catch (error) {
    console.error('LOGIN ERROR:', error.response?.data)
    throw error
  }
}

  const logout = async () => {
    try {
      await api.post('/auth/logout')
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      localStorage.removeItem('enaa_token')
      localStorage.removeItem('enaa_user')
      setUser(null)
    }
  }

  useEffect(() => {
    const token = localStorage.getItem('enaa_token')

    if (!token) {
      setLoading(false)
      return
    }

    api.get('/auth/me')
      .then((response) => {
        const currentUser = response.data.user || response.data

        setUser(currentUser)
        localStorage.setItem(
          'enaa_user',
          JSON.stringify(currentUser)
        )
      })
      .catch(() => {
        localStorage.removeItem('enaa_token')
        localStorage.removeItem('enaa_user')
        setUser(null)
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  const hasRole = (role) => {
    const roles = user?.roles || []

    return roles.some((item) =>
      typeof item === 'string'
        ? item === role
        : item.name === role
    )
  }

  const hasAnyRole = (roles) => {
    return roles.some((role) => hasRole(role))
  }

  const value = {
    user,
    loading,
    login,
    logout,
    hasRole,
    hasAnyRole,
    isAuthenticated: !!user,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}