import { useCallback, useEffect, useRef, useState } from 'react'
import type { MembershipWithProject } from '../api/types'
import { getMembershipsByUser } from '../api/projectsApi'

export interface UseMembershipsResult {
  memberships: MembershipWithProject[]
  loading: boolean
  error: string | null
  reload: () => Promise<void>
}

function toMessage(cause: unknown): string {
  return cause instanceof Error ? cause.message : 'Une erreur inconnue est survenue.'
}

export function useMemberships(userId: number): UseMembershipsResult {
  const [memberships, setMemberships] = useState<MembershipWithProject[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  const load = useCallback(
    (controller: AbortController) => {
      return getMembershipsByUser(userId, controller.signal)
        .then((data) => {
          if (controller.signal.aborted) {
            return
          }
          setMemberships(data)
          setError(null)
        })
        .catch((cause: unknown) => {
          if (controller.signal.aborted) {
            return
          }
          setError(toMessage(cause))
        })
        .finally(() => {
          if (!controller.signal.aborted) {
            setLoading(false)
          }
        })
    },
    [userId],
  )

  const reload = useCallback(async () => {
    abortRef.current?.abort()

    const controller = new AbortController()
    abortRef.current = controller

    setLoading(true)
    setError(null)
    await load(controller)
  }, [load])

  useEffect(() => {
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    void load(controller)

    return () => controller.abort()
  }, [load])

  return { memberships, loading, error, reload }
}
