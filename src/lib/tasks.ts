import type { Priority, Task, TaskStatus } from '../api/types'
import { toISODate } from './date'

export const STATUS_ORDER: readonly TaskStatus[] = ['TODO', 'DOING', 'DONE']

export const STATUS_LABELS: Record<TaskStatus, string> = {
  TODO: 'À faire',
  DOING: 'En cours',
  DONE: 'Terminé',
}

export function tasksByStatus(tasks: readonly Task[], status: TaskStatus): Task[] {
  return tasks.filter((task) => task.status === status)
}

export function isOverdue(task: Task, today: Date = new Date()): boolean {
  if (task.status === 'DONE' || task.dueDate === null) {
    return false
  }
  return task.dueDate < toISODate(today)
}

export function isTaskStatus(value: string): value is TaskStatus {
  return value === 'TODO' || value === 'DOING' || value === 'DONE'
}

export function isPriority(value: string): value is Priority {
  return value === 'LOW' || value === 'MEDIUM' || value === 'HIGH'
}

export interface TaskStatsData {
  total: number
  done: number
  percent: number
  overdue: number
}

export function computeStats(tasks: readonly Task[]): TaskStatsData {
  const total = tasks.length
  const done = tasks.filter((task) => task.status === 'DONE').length
  const overdue = tasks.filter((task) => isOverdue(task)).length

  return {
    total,
    done,
    percent: total === 0 ? 0 : Math.round((done / total) * 100),
    overdue,
  }
}
