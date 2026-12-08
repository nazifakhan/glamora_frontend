import { useCallback, useMemo, useState } from 'react'
import { login as loginRequest, register as registerRequest } from '../services/api'
import AuthContext from './AuthContextValue'

function readAuth() {
  try {
    return JSON.parse(localStorage.getItem('glamora-customer') || 'null')
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readAuth)

  async function login(credentials) {
    const result = await loginRequest(credentials)
    const nextSession = { token: result.token, user: result.user }
    localStorage.setItem('glamora-customer', JSON.stringify(nextSession))
    setSession(nextSession)
    return result
  }

  async function register(details) {
    const result = await registerRequest(details)
    const nextSession = { token: result.token, user: result.user }
    localStorage.setItem('glamora-customer', JSON.stringify(nextSession))
    setSession(nextSession)
    return result
  }

  const updateUser = useCallback((user) => {
    const nextSession = { ...session, user: { ...session?.user, ...user } }
    localStorage.setItem('glamora-customer', JSON.stringify(nextSession))
    setSession(nextSession)
  }, [session])

  function logout() {
    localStorage.removeItem('glamora-customer')
    setSession(null)
  }

  const value = useMemo(() => ({
    session,
    user: session?.user || null,
    token: session?.token || null,
    login,
    register,
    updateUser,
    logout,
  }), [session, updateUser])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
