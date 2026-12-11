import { use } from 'react'
import type { User } from '../api/types'
import { AuthContext, type AuthContextValue } from './AuthContext'

export function useAuth(): AuthContextValue {
  const value = use(AuthContext)
  if (value === null) {
    throw new Error('useAuth doit être utilisé dans un AuthProvider.')
  }
  return value
}

export function useCurrentUser(): User {
  const { state } = useAuth()
  if (state.status !== 'authenticated') {
    throw new Error('Aucun utilisateur connecté.')
  }
  return state.user
}
