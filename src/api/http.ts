const API_URL = import.meta.env.VITE_API_URL

let authToken: string | null = null
let unauthorizedHandler: (() => void) | null = null

export function setAuthToken(token: string | null) {
  authToken = token
}

export function setUnauthorizedHandler(handler: (() => void) | null) {
  unauthorizedHandler = handler
}

export class HttpError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'HttpError'
    this.status = status
  }
}

async function request(path: string, init: RequestInit = {}): Promise<Response> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }
  if (authToken !== null) {
    headers.Authorization = `Bearer ${authToken}`
  }

  let response: Response

  try {
    response = await fetch(`${API_URL}${path}`, { ...init, headers })
  } catch {
    throw new HttpError(
      0,
      'Impossible de joindre le serveur. Vérifiez que « npm run dev:all » est lancé.',
    )
  }

  if (response.status === 401) {
    unauthorizedHandler?.()
  }

  if (!response.ok) {
    const message =
      response.status === 401
        ? 'Votre session a expiré. Reconnectez-vous.'
        : `La requête a échoué (HTTP ${response.status}).`
    throw new HttpError(response.status, message)
  }

  return response
}

export async function apiGet<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await request(path, { signal })
  return response.json()
}

export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const response = await request(path, {
    method: 'POST',
    body: JSON.stringify(body),
  })
  return response.json()
}

export async function apiPatch<T>(path: string, body: unknown): Promise<T> {
  const response = await request(path, {
    method: 'PATCH',
    body: JSON.stringify(body),
  })
  return response.json()
}

export async function apiDelete(path: string): Promise<void> {
  await request(path, { method: 'DELETE' })
}
