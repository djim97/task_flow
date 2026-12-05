import { useEffect, useRef, useState } from 'react'
import { getCommentsByTask } from '../api/commentsApi'
import { HttpError } from '../api/http'
import type { CommentWithUser, Task } from '../api/types'
import { getTaskById } from '../api/tasksApi'

export interface UseTaskDetailResult {
  task: Task | null
  comments: CommentWithUser[]
  loading: boolean
  error: string | null
  notFound: boolean
}

export function useTaskDetail(taskId: number): UseTaskDetailResult {
  const [task, setTask] = useState<Task | null>(null)
  const [comments, setComments] = useState<CommentWithUser[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [notFound, setNotFound] = useState(false)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    Promise.all([
      getTaskById(taskId, controller.signal),
      getCommentsByTask(taskId, controller.signal),
    ])
      .then(([nextTask, nextComments]) => {
        if (controller.signal.aborted) {
          return
        }
        setTask(nextTask)
        setComments(nextComments)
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
          cause instanceof Error ? cause.message : 'La tâche est introuvable.',
        )
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      })

    return () => controller.abort()
  }, [taskId])

  return { task, comments, loading, error, notFound }
}
