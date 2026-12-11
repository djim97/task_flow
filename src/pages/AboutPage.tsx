import { useDocumentTitle } from '../hooks/useDocumentTitle'

const STACK = [
  'React 19',
  'TypeScript 6',
  'Vite 8',
  'Tailwind CSS 4',
  'React Router 8',
  'json-server 0.17.4',
]

const JALONS = [
  { tag: 'j1', label: 'Maquette statique typée' },
  { tag: 'j2', label: 'Board interactif local' },
  { tag: 'j3', label: "Branchement sur l'API" },
  { tag: 'j4', label: 'Navigation multi-pages' },
  { tag: 'j5', label: 'Authentification et état global' },
  { tag: 'j6', label: 'Architecture par features et TanStack Query' },
  { tag: 'j7', label: 'React 19 et performance' },
  { tag: 'j8', label: 'Tests et livraison' },
]

export function AboutPage() {
  useDocumentTitle('À propos')

  return (
    <section className="mx-auto max-w-3xl">
      <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
        À propos
      </p>
      <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
        TaskFlow Teams
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        Application Kanban d'équipe construite en huit jalons dans le cadre du
        projet fil rouge du module React, M1 Génie Logiciel, ISI (2026-2027).
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Stack technique
          </h2>
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {STACK.map((item) => (
              <li
                key={item}
                className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
              >
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Jalons
          </h2>
          <ol className="mt-3 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
            {JALONS.map((jalon) => (
              <li key={jalon.tag} className="flex items-baseline gap-2">
                <span className="w-7 shrink-0 font-mono text-xs font-semibold text-blue-600 dark:text-blue-400">
                  {jalon.tag}
                </span>
                {jalon.label}
              </li>
            ))}
          </ol>
        </section>
      </div>
    </section>
  )
}
