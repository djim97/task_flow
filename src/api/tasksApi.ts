import { apiDelete, apiGet, apiPatch, apiPost } from './http'
import type { Task, TaskDraft, TaskStatus } from './types'

export function getTasksByProject(
  projectId: number,
  signal?: AbortSignal,
): Promise<Task[]> {
  return apiGet<Task[]>(
    `/tasks?projectId=${projectId}&_sort=createdAt&_order=desc`,
    signal,
  )
}

export function getTaskById(id: number, signal?: AbortSignal): Promise<Task> {
  return apiGet<Task>(`/tasks/${id}`, signal)
}

export function createTask(projectId: number, draft: TaskDraft): Promise<Task> {
  const task: Omit<Task, 'id'> = {
    ...draft,
    projectId,
    status: 'TODO',
    assigneeId: null,
    createdAt: new Date().toISOString(),
  }

  return apiPost<Task>('/tasks', task)
}

export function updateTaskStatus(id: number, status: TaskStatus): Promise<Task> {
  return apiPatch<Task>(`/tasks/${id}`, { status })
}

export function deleteTask(id: number): Promise<void> {
  return apiDelete(`/tasks/${id}`)
}
