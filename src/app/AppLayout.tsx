import { Link, NavLink, Outlet, useNavigate } from 'react-router'
import { useAuth, useCurrentUser } from '../auth/useAuth'
import { ThemeToggle } from '../components/ThemeToggle'

export function AppLayout() {
  const user = useCurrentUser()
  const { logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3.5">
          <Link to="/projects" className="flex items-center gap-3">
            <div
              aria-hidden="true"
              className="grid size-9 place-items-center rounded-lg bg-gradient-to-br from-blue-500 to-indigo-500 text-sm font-black text-white shadow-lg shadow-blue-500/20"
            >
              TF
            </div>

            <div className="leading-tight">
              <p className="text-sm font-semibold text-white">TaskFlow Teams</p>
              <p className="text-xs text-slate-400">Kanban d'équipe</p>
            </div>
          </Link>

          <nav
            aria-label="Navigation principale"
            className="ml-auto flex items-center gap-1"
          >
            <NavLink
              to="/projects"
              className={({ isActive }) =>
                `rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                }`
              }
            >
              Projets
            </NavLink>
            <NavLink
              to="/about"
              className={({ isActive }) =>
                `rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                }`
              }
            >
              À propos
            </NavLink>
          </nav>

          <ThemeToggle className="text-slate-300 hover:bg-slate-800 hover:text-white" />

          <div className="flex items-center gap-2 rounded-full bg-slate-800 py-1 pr-1 pl-3 ring-1 ring-slate-700 ring-inset">
            <span className="max-w-36 truncate text-xs font-medium text-slate-200">
              {user.name}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-full bg-slate-700 px-2.5 py-1 text-[11px] font-semibold text-slate-100 transition hover:bg-slate-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
            >
              Déconnexion
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:py-8">
        <Outlet />
      </main>
    </div>
  )
}
