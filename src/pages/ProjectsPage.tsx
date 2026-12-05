import { Link } from 'react-router'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useMemberships } from '../hooks/useMemberships'

const DEMO_USER_ID = 1

export function ProjectsPage() {
  const { memberships, loading, error, reload } = useMemberships(DEMO_USER_ID)

  useDocumentTitle('Projets')

  return (
    <section aria-labelledby="projects-title" className="flex flex-col gap-5">
      <header>
        <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
          Espace de travail
        </p>
        <h1
          id="projects-title"
          className="text-2xl font-bold tracking-tight text-slate-900"
        >
          Mes projets
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-500">
          Les projets dont vous êtes membre, avec votre rôle.
        </p>
      </header>

      {loading && memberships.length === 0 && (
        <p
          role="status"
          className="rounded-xl border border-slate-200 bg-white p-6 text-sm font-medium text-slate-500"
        >
          Chargement des projets.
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

      {!loading && error === null && memberships.length === 0 && (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">
          Aucun projet pour cet utilisateur.
        </p>
      )}

      <ul className="grid gap-3 sm:grid-cols-2">
        {memberships.map(({ id, project, role }) => (
          <li key={id}>
            <Link
              to={`/projects/${project.id}`}
              className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-blue-300 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-base leading-snug font-semibold text-slate-900">
                  {project.name}
                </h2>
                <span
                  className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${
                    role === 'OWNER'
                      ? 'bg-blue-50 text-blue-700 ring-blue-200'
                      : 'bg-slate-100 text-slate-600 ring-slate-200'
                  }`}
                >
                  {role === 'OWNER' ? 'Propriétaire' : 'Membre'}
                </span>
              </div>

              <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-500">
                {project.description}
              </p>

              <span className="mt-4 text-xs font-semibold text-blue-600 transition group-hover:text-blue-700">
                Ouvrir le board
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
