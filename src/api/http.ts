const API_URL = import.meta.env.VITE_API_URL

export class HttpError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'HttpError'
    this.status = status
  }
}

async function request(path: string, init: RequestInit = {}): Promise<Response> {
  let response: Response

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json' },
    })
  } catch {
    throw new HttpError(
      0,
      'Impossible de joindre le serveur. Vérifiez que « npm run api » est lancé.',
    )
  }

  if (!response.ok) {
    throw new HttpError(
      response.status,
      `La requête a échoué (HTTP ${response.status}).`,
    )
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
