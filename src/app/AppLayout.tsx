import { Link, NavLink, Outlet } from 'react-router'

export function AppLayout() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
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

          <span className="rounded-full bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-300 ring-1 ring-slate-700 ring-inset">
            API json-server
          </span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:py-8">
        <Outlet />
      </main>
    </div>
  )
}
