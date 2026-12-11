import { useState, type FormEvent } from 'react'
import { Navigate, useLocation } from 'react-router'
import { HttpError } from '../api/http'
import { useAuth } from '../auth/useAuth'
import { ThemeToggle } from '../components/ThemeToggle'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

interface LoginLocationState {
  from?: {
    pathname: string
    search: string
    hash: string
  }
}

function getRedirectTarget(state: unknown): string {
  if (state === null || typeof state !== 'object') {
    return '/projects'
  }

  const from = (state as LoginLocationState).from
  if (from === undefined) {
    return '/projects'
  }

  return `${from.pathname}${from.search}${from.hash}`
}

const fieldClasses =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-xs outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500'

export function LoginPage() {
  const { state, login } = useAuth()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useDocumentTitle('Connexion')

  const redirectTo = getRedirectTarget(location.state)

  if (state.status === 'authenticated') {
    return <Navigate to={redirectTo} replace />
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (email.trim() === '' || password === '') {
      setError('Renseignez votre email et votre mot de passe.')
      return
    }

    setError(null)
    setSubmitting(true)

    try {
      await login(email.trim(), password)
    } catch (cause) {
      if (cause instanceof HttpError && cause.status === 400) {
        setError('Email ou mot de passe incorrect.')
      } else {
        setError(
          cause instanceof Error ? cause.message : 'Connexion impossible.',
        )
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-slate-50 px-4 py-10 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="w-full max-w-md">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              aria-hidden="true"
              className="grid size-9 place-items-center rounded-lg bg-gradient-to-br from-blue-500 to-indigo-500 text-sm font-black text-white shadow-lg shadow-blue-500/20"
            >
              TF
            </div>
            <div className="leading-tight">
              <p className="text-sm font-semibold">TaskFlow Teams</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Kanban d'équipe
              </p>
            </div>
          </div>

          <ThemeToggle className="border border-slate-300 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800" />
        </div>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Accès sécurisé
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">Connexion</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Identifiez-vous pour retrouver vos projets et leur board.
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-5 flex flex-col gap-4">
            <div>
              <label
                htmlFor="login-email"
                className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                Email
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="prenom@taskflow.test"
                className={fieldClasses}
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                Mot de passe
              </label>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Votre mot de passe"
                className={fieldClasses}
              />
            </div>

            {error !== null && (
              <p
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-blue-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Connexion en cours.' : 'Se connecter'}
            </button>
          </form>

          <p className="mt-4 text-xs text-slate-400 dark:text-slate-500">
            Comptes de test et mot de passe : voir le README.
          </p>
        </section>
      </div>
    </div>
  )
}
