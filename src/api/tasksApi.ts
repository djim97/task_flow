import { apiDelete, apiGet, apiPatch, apiPost } from './http'
import type { Task, TaskDraft, TaskStatus } from './types'

/** Tâches d'un projet, les plus récentes d'abord (tri fait par json-server). */
export function getTasksByProject(
  projectId: number,
  signal?: AbortSignal,
): Promise<Task[]> {
  return apiGet<Task[]>(
    `/tasks?projectId=${projectId}&_sort=createdAt&_order=desc`,
    signal,
  )
}

/**
 * Crée une tâche. Le formulaire ne fournit qu'un brouillon :
 * c'est ici qu'on complète le statut, le projet, l'assigné et la date.
 * L'`id` est attribué par json-server, on ne l'envoie jamais.
 */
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

/** PATCH partiel : on n'envoie que le champ qui change. */
export function updateTaskStatus(id: number, status: TaskStatus): Promise<Task> {
  return apiPatch<Task>(`/tasks/${id}`, { status })
}

/** Supprime une tâche ; le Board recharge la liste ensuite. */
export function deleteTask(id: number): Promise<void> {
  return apiDelete(`/tasks/${id}`)
}
