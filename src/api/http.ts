/** Adresse de l'API, lue dans .env.local (VITE_API_URL). */
const API_URL = import.meta.env.VITE_API_URL

/**
 * Erreur levée pour toute réponse HTTP non 2xx, ou si le serveur est arrêté.
 * `status` vaut 0 quand la requête n'a jamais atteint le serveur.
 */
export class HttpError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'HttpError'
    this.status = status
  }
}

/**
 * Une seule fonction fait le fetch : les composants ne verront jamais `fetch`.
 * Elle renvoie la Response brute ; les fonctions apiXxx s'occupent du JSON.
 */
async function request(path: string, init: RequestInit = {}): Promise<Response> {
  let response: Response

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json' },
    })
  } catch {
    // `fetch` rejette quand le serveur est injoignable (json-server arrêté).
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

/** GET : lit une ressource et renvoie son JSON typé. */
export async function apiGet<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await request(path, { signal })
  return response.json()
}

/** POST : envoie un corps JSON et renvoie la ressource créée par le serveur. */
export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const response = await request(path, {
    method: 'POST',
    body: JSON.stringify(body),
  })
  return response.json()
}

/** PATCH : modifie une partie d'une ressource et renvoie la version à jour. */
export async function apiPatch<T>(path: string, body: unknown): Promise<T> {
  const response = await request(path, {
    method: 'PATCH',
    body: JSON.stringify(body),
  })
  return response.json()
}

/** DELETE : supprime une ressource. json-server renvoie `{}`, on l'ignore. */
export async function apiDelete(path: string): Promise<void> {
  await request(path, { method: 'DELETE' })
}
