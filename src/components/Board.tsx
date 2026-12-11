import { useState } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import type { TaskDraft, TaskStatus } from '../api/types'
import { createTask, deleteTask, updateTaskStatus } from '../api/tasksApi'
import { useDebounce } from '../hooks/useDebounce'
import { useTasks } from '../hooks/useTasks'
import { STATUS_LABELS, STATUS_ORDER, isTaskStatus, tasksByStatus } from '../lib/tasks'
import { Column } from './Column'
import { TaskCard } from './TaskCard'
import { TaskForm } from './TaskForm'
import { TaskStats } from './TaskStats'

interface BoardProps {
  projectId: number
  canDelete: boolean
}

interface StatusFilterOption {
  value: TaskStatus | 'ALL'
  label: string
}

const STATUS_FILTERS: readonly StatusFilterOption[] = [
  { value: 'ALL', label: 'Toutes' },
  { value: 'TODO', label: STATUS_LABELS.TODO },
  { value: 'DOING', label: STATUS_LABELS.DOING },
  { value: 'DONE', label: STATUS_LABELS.DONE },
]

function SearchIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-slate-400"
      aria-hidden="true"
    >
      <circle cx="7" cy="7" r="4.5" />
      <path d="m10.5 10.5 3 3" />
    </svg>
  )
}

export function Board({ projectId, canDelete }: BoardProps) {
  const { tasks, loading, error, reload } = useTasks(projectId)
  const [searchParams, setSearchParams] = useSearchParams()
  const { search } = useLocation()
  const [actionError, setActionError] = useState<string | null>(null)

  const statusParam = searchParams.get('status')
  const statusFilter: TaskStatus | 'ALL' =
    statusParam !== null && isTaskStatus(statusParam) ? statusParam : 'ALL'
  const query = searchParams.get('q') ?? ''
  const debouncedQuery = useDebounce(query, 300)

  function updateParam(key: string, value: string) {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current)
        if (value === '') {
          next.delete(key)
        } else {
          next.set(key, value)
        }
        return next
      },
      { replace: true },
    )
  }

  function resetFilters() {
    setSearchParams({}, { replace: true })
  }

  async function handleCreate(draft: TaskDraft) {
    setActionError(null)
    try {
      await createTask(projectId, draft)
      await reload()
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : 'Création impossible.')
    }
  }

  async function handleStatusChange(id: number, status: TaskStatus) {
    setActionError(null)
    try {
      await updateTaskStatus(id, status)
      await reload()
    } catch (cause) {
      setActionError(
        cause instanceof Error ? cause.message : 'Mise à jour impossible.',
      )
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm('Supprimer cette tâche ?')) {
      return
    }

    setActionError(null)
    try {
      await deleteTask(id)
      await reload()
    } catch (cause) {
      setActionError(
        cause instanceof Error ? cause.message : 'Suppression impossible.',
      )
    }
  }

  const normalizedQuery = debouncedQuery.trim().toLowerCase()
  const visibleTasks = tasks.filter((task) => {
    if (statusFilter !== 'ALL' && task.status !== statusFilter) {
      return false
    }
    return (
      normalizedQuery === '' ||
      task.title.toLowerCase().includes(normalizedQuery)
    )
  })

  const filtersActive = statusFilter !== 'ALL' || query !== ''

  return (
    <section aria-labelledby="board-title" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Kanban
          </p>
          <h2
            id="board-title"
            className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100"
          >
            Tableau de bord
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Filtrer par statut"
            className="flex rounded-lg border border-slate-200 bg-white p-1 shadow-xs dark:border-slate-800 dark:bg-slate-900"
          >
            {STATUS_FILTERS.map((option) => {
              const isActive = statusFilter === option.value
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() =>
                    updateParam('status', option.value === 'ALL' ? '' : option.value)
                  }
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                    isActive
                      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                      : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  {option.label}
                </button>
              )
            })}
          </div>

          <label className="relative block w-full sm:w-64">
            <span className="sr-only">Rechercher une tâche</span>
            <SearchIcon />
            <input
              type="search"
              value={query}
              onChange={(event) => updateParam('q', event.target.value)}
              placeholder="Rechercher une tâche."
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 shadow-xs outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </label>

          {filtersActive && (
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              Réinitialiser
            </button>
          )}
        </div>
      </div>

      {loading && tasks.length === 0 && (
        <p
          role="status"
          className="rounded-xl border border-slate-200 bg-white p-6 text-sm font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
        >
          Chargement des tâches.
        </p>
      )}

      {error !== null && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950/50"
        >
          <div>
            <p className="text-sm font-semibold text-red-800 dark:text-red-200">
              API injoignable
            </p>
            <p className="mt-0.5 text-xs text-red-700 dark:text-red-300">{error}</p>
          </div>
          <button
            type="button"
            onClick={() => void reload()}
            className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
          >
            Réessayer
          </button>
        </div>
      )}

      {actionError !== null && (
        <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
          {actionError}
        </p>
      )}

      {loading && tasks.length > 0 && (
        <p role="status" className="text-xs text-slate-500 dark:text-slate-400">
          Mise à jour.
        </p>
      )}

      <TaskStats tasks={tasks} />
      <TaskForm onCreate={handleCreate} />

      {tasks.length > 0 && visibleTasks.length === 0 && (
        <p
          role="status"
          className="rounded-xl border border-dashed border-slate-300 bg-white p-4 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400"
        >
          Aucune tâche ne correspond aux filtres.
        </p>
      )}

      <div className="grid gap-3 md:grid-cols-3">
        {STATUS_ORDER.map((status) => (
          <Column key={status} status={status}>
            {tasksByStatus(visibleTasks, status).map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                detailHref={`/projects/${projectId}/tasks/${task.id}${search}`}
                canDelete={canDelete}
                onStatusChange={handleStatusChange}
                onDelete={handleDelete}
              />
            ))}
          </Column>
        ))}
      </div>
    </section>
  )
}
