import { useCallback, useEffect, useReducer, type ReactNode } from 'react'
import { loginRequest } from '../api/authApi'
import { setAuthToken, setUnauthorizedHandler } from '../api/http'
import { AuthContext } from './AuthContext'
import { anonymousState, authReducer, type AuthState } from './authReducer'
import { clearSession, loadSession, saveSession } from './storage'

interface AuthProviderProps {
  children: ReactNode
}

function createInitialState(): AuthState {
  const session = loadSession()
  if (session === null) {
    return anonymousState
  }

  setAuthToken(session.token)
  return { status: 'authenticated', token: session.token, user: session.user }
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [state, dispatch] = useReducer(authReducer, null, createInitialState)

  const login = useCallback(async (email: string, password: string) => {
    const response = await loginRequest(email, password)
    const user = {
      id: response.user.id,
      name: response.user.name,
      email: response.user.email,
    }

    setAuthToken(response.accessToken)
    saveSession({ token: response.accessToken, user })
    dispatch({ type: 'login', token: response.accessToken, user })
  }, [])

  const logout = useCallback(() => {
    setAuthToken(null)
    clearSession()
    dispatch({ type: 'logout' })
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(logout)
    return () => setUnauthorizedHandler(null)
  }, [logout])

  useEffect(() => {
    setAuthToken(state.status === 'authenticated' ? state.token : null)
  }, [state])

  return (
    <AuthContext value={{ state, login, logout }}>
      {children}
    </AuthContext>
  )
}
