import { Link } from 'react-router'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export function NotFoundPage() {
  useDocumentTitle('Page introuvable')

  return (
    <section className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <p
        aria-hidden="true"
        className="text-5xl font-black tracking-tight text-slate-200 dark:text-slate-700"
      >
        404
      </p>
      <h1 className="mt-2 text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
        Page introuvable
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
        La page demandée n'existe pas, ou l'identifiant du projet est invalide.
      </p>
      <Link
        to="/projects"
        className="mt-5 inline-flex rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
      >
        Retour aux projets
      </Link>
    </section>
  )
}
