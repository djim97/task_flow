import { isRouteErrorResponse, Link, useRouteError } from 'react-router'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

function toMessage(error: unknown): string {
  if (isRouteErrorResponse(error)) {
    return error.statusText === ''
      ? `La requête a échoué (HTTP ${error.status}).`
      : error.statusText
  }

  return error instanceof Error
    ? error.message
    : 'Une erreur inattendue est survenue.'
}

export function ErrorPage() {
  const error = useRouteError()

  useDocumentTitle('Erreur')

  const status = isRouteErrorResponse(error) ? error.status : null

  return (
    <div className="grid min-h-screen place-items-center bg-slate-50 px-4 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <section
        role="alert"
        className="w-full max-w-lg rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm dark:border-red-900 dark:bg-slate-900"
      >
        <p className="text-[11px] font-semibold tracking-wider text-red-500 uppercase">
          Erreur{status === null ? '' : ` ${status}`}
        </p>
        <h1 className="mt-2 text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          La page n'a pas pu être affichée
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          {toMessage(error)}
        </p>
        <Link
          to="/projects"
          className="mt-5 inline-flex rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          Retour aux projets
        </Link>
      </section>
    </div>
  )
}
