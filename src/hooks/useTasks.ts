import { useCallback, useEffect, useRef, useState } from 'react'
import type { Task } from '../api/types'
import { getTasksByProject } from '../api/tasksApi'

export interface UseTasksResult {
  tasks: Task[]
  loading: boolean
  error: string | null
  reload: () => Promise<void>
}

function toMessage(cause: unknown): string {
  return cause instanceof Error ? cause.message : 'Une erreur inconnue est survenue.'
}

export function useTasks(projectId: number): UseTasksResult {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const abortRef = useRef<AbortController | null>(null)

  const load = useCallback(
    (controller: AbortController) => {
      return getTasksByProject(projectId, controller.signal)
        .then((data) => {
          if (controller.signal.aborted) {
            return
          }
          setTasks(data)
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
    [projectId],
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

  return { tasks, loading, error, reload }
}
