import { apiGet } from './http'
import type { CommentWithUser } from './types'

export function getCommentsByTask(
  taskId: number,
  signal?: AbortSignal,
): Promise<CommentWithUser[]> {
  return apiGet<CommentWithUser[]>(
    `/comments?taskId=${taskId}&_sort=createdAt&_order=asc&_expand=user`,
    signal,
  )
}
