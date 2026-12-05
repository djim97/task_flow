import { useCallback, useEffect, useRef, useState } from 'react'
import { HttpError } from '../api/http'
import type { Project } from '../api/types'
import { getProjectById } from '../api/projectsApi'

export interface UseProjectResult {
  project: Project | null
  loading: boolean
  error: string | null
  notFound: boolean
  reload: () => Promise<void>
}

export function useProject(projectId: number): UseProjectResult {
  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [notFound, setNotFound] = useState(false)
  const abortRef = useRef<AbortController | null>(null)

  const load = useCallback(
    (controller: AbortController) => {
      return getProjectById(projectId, controller.signal)
        .then((data) => {
          if (controller.signal.aborted) {
            return
          }
          setProject(data)
          setNotFound(false)
          setError(null)
        })
        .catch((cause: unknown) => {
          if (controller.signal.aborted) {
            return
          }
          if (cause instanceof HttpError && cause.status === 404) {
            setNotFound(true)
            return
          }
          setError(
            cause instanceof Error ? cause.message : 'Le projet est introuvable.',
          )
        })
        .finally(() => {
          if (!controller.signal.aborted) {
            setLoading(false)
          }
        })
    },
    [projectId],
  )

  const reload = useCallback(async () => {
    abortRef.current?.abort()

    const controller = new AbortController()
    abortRef.current = controller

    setLoading(true)
    setError(null)
    setNotFound(false)
    await load(controller)
  }, [load])

  useEffect(() => {
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    void load(controller)

    return () => controller.abort()
  }, [load])

  return { project, loading, error, notFound, reload }
}
