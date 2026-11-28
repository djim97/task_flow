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

/**
 * Charge les tâches d'un projet et expose son état.
 * Le composant ne connaît ni fetch ni URL : tout est ici.
 */
export function useTasks(projectId: number): UseTasksResult {
  const [tasks, setTasks] = useState<Task[]>([])
  // Le premier chargement démarre dès le montage : loading vaut true au départ.
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Une seule requête à la fois : on garde le contrôleur courant dans un ref.
  // Un ref ne provoque pas de rendu, c'est exactement ce qu'on veut ici.
  const abortRef = useRef<AbortController | null>(null)

  /**
   * Requête privée : elle range le résultat, sans toucher à `loading` au départ.
   * Les setState sont dans des callbacks (.then/.catch), donc jamais synchrones.
   */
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
          // Une requête annulée n'est pas une erreur : on ne touche à rien.
          if (controller.signal.aborted) {
            return
          }
          setError(toMessage(cause))
        })
        .finally(() => {
          // Seule la requête encore active a le droit de retirer le chargement.
          if (!controller.signal.aborted) {
            setLoading(false)
          }
        })
    },
    [projectId],
  )

  /** Rechargement public : après une création, un changement de statut, etc. */
  const reload = useCallback(async () => {
    // 1. Annuler la requête précédente : elle ne doit pas écraser la nouvelle.
    abortRef.current?.abort()

    // 2. Nouvelle requête, avec son propre signal d'annulation.
    const controller = new AbortController()
    abortRef.current = controller

    setLoading(true)
    setError(null)
    await load(controller)
  }, [load])

  // Au montage : premier chargement. Au démontage : annulation.
  useEffect(() => {
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    void load(controller)

    return () => controller.abort()
  }, [load])

  return { tasks, loading, error, reload }
}
