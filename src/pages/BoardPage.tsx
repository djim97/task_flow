import { Link, Outlet, useParams } from 'react-router'
import { useCurrentUser } from '../auth/useAuth'
import { Board } from '../components/Board'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useProject } from '../hooks/useProject'
import { parseId } from '../lib/params'
import { NotFoundPage } from './NotFoundPage'

export function BoardPage() {
  const { projectId: projectIdParam } = useParams()
  const projectId = parseId(projectIdParam)

  if (projectId === null) {
    return <NotFoundPage />
  }

  return <ProjectBoard key={projectId} projectId={projectId} />
}

interface ProjectBoardProps {
  projectId: number
}

function ProjectBoard({ projectId }: ProjectBoardProps) {
  const user = useCurrentUser()
  const { project, loading, error, notFound, reload } = useProject(projectId)

  useDocumentTitle(project?.name ?? 'Projet')

  if (notFound) {
    return <NotFoundPage />
  }

  if (loading) {
    return (
      <p
        role="status"
        className="rounded-xl border border-slate-200 bg-white p-6 text-sm font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
      >
        Chargement du projet.
      </p>
    )
  }

  if (error !== null || project === null) {
    return (
      <div
        role="alert"
        className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950/50"
      >
        <div>
          <p className="text-sm font-semibold text-red-800 dark:text-red-200">
            Projet indisponible
          </p>
          <p className="mt-0.5 text-xs text-red-700 dark:text-red-300">
            {error ?? 'Le projet est introuvable.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void reload()}
            className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
          >
            Réessayer
          </button>
          <Link
            to="/projects"
            className="rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 dark:border-red-900 dark:bg-slate-900 dark:text-red-300 dark:hover:bg-slate-800"
          >
            Retour aux projets
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <header>
        <Link
          to="/projects"
          className="text-xs font-semibold text-blue-600 transition hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:text-blue-400 dark:hover:text-blue-300"
        >
          Retour aux projets
        </Link>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          {project.name}
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-500 dark:text-slate-400">
          {project.description}
        </p>
      </header>

      <Board projectId={projectId} canDelete={project.ownerId === user.id} />
      <Outlet />
    </div>
  )
}
