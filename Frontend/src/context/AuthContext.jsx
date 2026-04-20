import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

function readStoredUser(token) {
  const decoded = api.decodeTaskforgeToken(token)
  if (decoded) {
    return {
      email: decoded.email || decoded.sub || 'demo@taskforge.ai',
      name: decoded.name || (decoded.email || decoded.sub || 'demo').split('@')[0],
      role: decoded.role || 'user',
      demo: Boolean(decoded.demo),
    }
  }

  return null
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return value
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const [user, setUser] = useState(() => (token ? readStoredUser(token) : null))
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const storedToken = localStorage.getItem('token')
    if (storedToken && storedToken !== token) {
      setToken(storedToken)
      setUser(readStoredUser(storedToken))
    }
    setLoading(false)
  }, [token])

  const login = (newToken) => {
    localStorage.setItem('token', newToken)
    setToken(newToken)
    setUser(readStoredUser(newToken))
  }

  const logout = () => {
    localStorage.removeItem('token')
    setToken(null)
    setUser(null)
  }

  const value = useMemo(
    () => ({
      token,
      user,
      login,
      logout,
      loading,
    }),
    [token, user, loading],
  )

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center bg-slate-950 text-slate-300">
        <div className="glass-panel px-6 py-5 text-sm tracking-[0.24em] uppercase text-slate-400">
          Booting TaskForge AI
        </div>
      </div>
    )
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
