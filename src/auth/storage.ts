import type { User } from '../api/types'

const STORAGE_KEY = 'taskflow.session'

export interface StoredSession {
  token: string
  user: User
}

interface TokenPayload {
  exp: number
}

function decodePayload(token: string): TokenPayload | null {
  const part = token.split('.')[1]
  if (part === undefined) {
    return null
  }

  try {
    const base64 = part.replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')
    const parsed: unknown = JSON.parse(atob(padded))

    if (parsed === null || typeof parsed !== 'object') {
      return null
    }

    const exp = (parsed as { exp?: unknown }).exp
    return typeof exp === 'number' ? { exp } : null
  } catch {
    return null
  }
}

export function isTokenValid(token: string): boolean {
  const payload = decodePayload(token)
  return payload !== null && payload.exp * 1000 > Date.now()
}

function isStoredSession(value: unknown): value is StoredSession {
  if (value === null || typeof value !== 'object') {
    return false
  }

  const candidate = value as Partial<StoredSession>
  return (
    typeof candidate.token === 'string' &&
    candidate.user !== undefined &&
    candidate.user !== null &&
    typeof candidate.user.id === 'number' &&
    typeof candidate.user.name === 'string' &&
    typeof candidate.user.email === 'string'
  )
}

export function loadSession(): StoredSession | null {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (raw === null) {
    return null
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    clearSession()
    return null
  }

  if (isStoredSession(parsed) && isTokenValid(parsed.token)) {
    return parsed
  }

  clearSession()
  return null
}

export function saveSession(session: StoredSession): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
}

export function clearSession(): void {
  localStorage.removeItem(STORAGE_KEY)
}
