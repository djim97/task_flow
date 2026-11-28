import { useState } from 'react'
import type { TaskDraft, TaskStatus } from '../api/types'
import { createTask, deleteTask, updateTaskStatus } from '../api/tasksApi'
import { useDebounce } from '../hooks/useDebounce'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useTasks } from '../hooks/useTasks'
import { STATUS_ORDER, tasksByStatus } from '../lib/tasks'
import { Column } from './Column'
import { TaskCard } from './TaskCard'
import { TaskForm } from './TaskForm'
import { TaskStats } from './TaskStats'

/** Projet affiché pour l'instant ; le routeur (J4) le lira dans l'URL. */
const PROJECT_ID = 1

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

export function Board() {
  // Toutes les données viennent du hook : plus de mockTasks, plus de setTasks.
  const { tasks, loading, error, reload } = useTasks(PROJECT_ID)
  const [query, setQuery] = useState('')
  const debouncedQuery = useDebounce(query, 300)
  const [actionError, setActionError] = useState<string | null>(null)

  useDocumentTitle('Projet 1')

  async function handleCreate(draft: TaskDraft) {
    setActionError(null)
    try {
      await createTask(PROJECT_ID, draft)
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
      setActionError(cause instanceof Error ? cause.message : 'Mise à jour impossible.')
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
      setActionError(cause instanceof Error ? cause.message : 'Suppression impossible.')
    }
  }

  // Liste dérivée : recalculée au rendu, à partir de la recherche retardée.
  const visibleTasks = tasks.filter((task) =>
    task.title.toLowerCase().includes(debouncedQuery.trim().toLowerCase()),
  )

  return (
    <section aria-labelledby="board-title" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Kanban
          </p>
          <h2 id="board-title" className="text-xl font-bold tracking-tight text-slate-900">
            Tableau de bord
          </h2>
        </div>

        <label className="relative block w-full sm:w-64">
          <span className="sr-only">Rechercher une tâche</span>
          <SearchIcon />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Rechercher une tâche…"
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 shadow-xs outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
          />
        </label>
      </div>

      {loading && tasks.length === 0 && (
        <p
          role="status"
          className="rounded-xl border border-slate-200 bg-white p-6 text-sm font-medium text-slate-500"
        >
          Chargement des tâches…
        </p>
      )}

      {error !== null && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4"
        >
          <div>
            <p className="text-sm font-semibold text-red-800">API injoignable</p>
            <p className="mt-0.5 text-xs text-red-700">{error}</p>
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
        <p role="alert" className="text-xs font-medium text-red-600">
          {actionError}
        </p>
      )}

      {loading && tasks.length > 0 && (
        <p role="status" className="text-xs text-slate-500">
          Mise à jour…
        </p>
      )}

      <TaskStats tasks={tasks} />
      <TaskForm onCreate={handleCreate} />

      <div className="grid gap-3 md:grid-cols-3">
        {STATUS_ORDER.map((status) => (
          <Column key={status} status={status}>
            {tasksByStatus(visibleTasks, status).map((task) => (
              <TaskCard
                key={task.id}
                task={task}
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
