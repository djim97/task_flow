import type { ReactNode } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useTaskDetail } from '../hooks/useTaskDetail'
import { formatDateTime, formatDueDate } from '../lib/date'
import { parseId } from '../lib/params'
import { STATUS_LABELS } from '../lib/tasks'
import { PriorityBadge } from './PriorityBadge'

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      className="size-4"
      aria-hidden="true"
    >
      <path d="m4 4 8 8M12 4l-8 8" />
    </svg>
  )
}

interface PanelShellProps {
  closeTo: string
  title: string
  children: ReactNode
}

function PanelShell({ closeTo, title, children }: PanelShellProps) {
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <Link
        to={closeTo}
        aria-label="Fermer le panneau de détail"
        className="absolute inset-0 bg-slate-900/40"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-detail-title"
        className="relative flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
      >
        <header className="flex items-start justify-between gap-3 border-b border-slate-200 p-4 dark:border-slate-800">
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              Détail de la tâche
            </p>
            <h2
              id="task-detail-title"
              className="mt-1 text-lg leading-snug font-bold text-slate-900 dark:text-slate-100"
            >
              {title}
            </h2>
          </div>

          <Link
            to={closeTo}
            aria-label="Fermer"
            className="grid size-8 shrink-0 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <CloseIcon />
          </Link>
        </header>

        <div className="flex-1 overflow-y-auto p-4">{children}</div>
      </aside>
    </div>
  )
}

export function TaskDetailPanel() {
  const { projectId: projectIdParam, taskId: taskIdParam } = useParams()
  const projectId = parseId(projectIdParam)
  const taskId = parseId(taskIdParam)

  if (projectId === null || taskId === null) {
    return (
      <PanelShell closeTo="/projects" title="Tâche introuvable">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          L'identifiant de la tâche est invalide.
        </p>
      </PanelShell>
    )
  }

  return <TaskDetail key={taskId} projectId={projectId} taskId={taskId} />
}

interface TaskDetailProps {
  projectId: number
  taskId: number
}

function TaskDetail({ projectId, taskId }: TaskDetailProps) {
  const location = useLocation()
  const { task, comments, loading, error, notFound } = useTaskDetail(taskId)
  const wrongProject = task !== null && task.projectId !== projectId

  useDocumentTitle(
    notFound || wrongProject ? 'Tâche introuvable' : (task?.title ?? 'Tâche'),
  )

  const closeTo = `/projects/${projectId}${location.search}`

  if (loading) {
    return (
      <PanelShell closeTo={closeTo} title="Chargement">
        <p role="status" className="text-sm text-slate-500 dark:text-slate-400">
          Chargement de la tâche.
        </p>
      </PanelShell>
    )
  }

  if (notFound || wrongProject) {
    return (
      <PanelShell closeTo={closeTo} title="Tâche introuvable">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Cette tâche n'existe pas dans ce projet.
        </p>
      </PanelShell>
    )
  }

  if (error !== null || task === null) {
    return (
      <PanelShell closeTo={closeTo} title="Tâche indisponible">
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200"
        >
          {error ?? 'La tâche est introuvable.'}
        </div>
      </PanelShell>
    )
  }

  return (
    <PanelShell closeTo={closeTo} title={task.title}>
      <div className="flex flex-wrap items-center gap-2">
        <PriorityBadge priority={task.priority} />
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200 ring-inset dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700">
          {STATUS_LABELS[task.status]}
        </span>
        {task.dueDate !== null && (
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Échéance : {formatDueDate(task.dueDate)}
          </span>
        )}
      </div>

      {task.description !== '' && (
        <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {task.description}
        </p>
      )}

      <section className="mt-6">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Commentaires ({comments.length})
        </h3>

        {comments.length === 0 ? (
          <p className="mt-2 rounded-xl border border-dashed border-slate-300 px-3 py-6 text-center text-xs text-slate-400 dark:border-slate-700 dark:text-slate-500">
            Aucun commentaire.
          </p>
        ) : (
          <ul className="mt-3 flex flex-col gap-2.5">
            {comments.map((comment) => (
              <li
                key={comment.id}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    {comment.user.name}
                  </p>
                  <time
                    dateTime={comment.createdAt}
                    className="text-[11px] text-slate-400"
                  >
                    {formatDateTime(comment.createdAt)}
                  </time>
                </div>
                <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {comment.body}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </PanelShell>
  )
}
