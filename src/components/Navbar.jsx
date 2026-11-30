import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { MenuIcon, CloseIcon, HomeIcon, ArchiveIcon, LogIcon } from './Icons'

const ADMIN_LINKS = [
  { to: '/', label: 'Lost & Found board', icon: HomeIcon, end: true },
  { to: '/archived', label: 'Archived', icon: ArchiveIcon },
  { to: '/audit-logs', label: 'Audit Logs', icon: LogIcon },
]

export default function Navbar() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const isAdmin = profile?.role === 'admin'
  const [open, setOpen] = useState(false)

  // Close the menu whenever the page changes
  useEffect(() => setOpen(false), [location.pathname])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  async function logout() {
    await supabase.auth.signOut()
    navigate('/')
  }

  return (
    <>
      <header className="sticky top-0 z-40 h-14 border-b border-stone-200 bg-white/90 backdrop-blur">
        <nav className="mx-auto flex h-full max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-3">
            {isAdmin && (
              <button
                onClick={() => setOpen(true)}
                aria-label="Open admin menu"
                className="-ml-2 rounded-full p-2 text-stone-700 hover:bg-stone-100"
              >
                <MenuIcon className="h-6 w-6" />
              </button>
            )}
            <Link to="/" className="text-lg font-bold tracking-tight text-stone-900">
              Nawala'tFound
            </Link>
          </div>

          <div className="flex items-center gap-3 text-sm">
            {user ? (
              <>
                <span className="hidden max-w-[12rem] truncate italic text-stone-500 sm:inline">
                  {profile?.full_name || user.email}
                </span>
                <button onClick={logout} className="rounded-full px-3 py-1.5 font-semibold text-stone-800 hover:bg-stone-100">
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="rounded-full px-3 py-1.5 font-semibold text-stone-800 hover:bg-stone-100">
                  Log in
                </Link>
                <Link to="/signup" className="rounded-full bg-pine-700 px-4 py-1.5 font-semibold text-white hover:bg-pine-800">
                  Sign up
                </Link>
              </>
            )}
          </div>
        </nav>
      </header>

      {isAdmin && open && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Admin menu">
          <div className="absolute inset-0 animate-fade-in bg-black/40 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] animate-slide-in-left flex-col bg-white shadow-xl">
            <div className="flex h-14 items-center justify-between border-b border-stone-200 px-4">
              <span className="font-bold tracking-tight">Nawala'tFound</span>
              <button onClick={() => setOpen(false)} aria-label="Close menu" className="rounded-full p-2 text-stone-500 hover:bg-stone-100">
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>
            <p className="px-5 pt-5 text-xs font-semibold uppercase tracking-wider text-stone-400">Admin tools</p>
            <ul className="mt-2 space-y-1 px-3">
              {ADMIN_LINKS.map(({ to, label, icon: Icon, end }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    end={end}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${
                        isActive ? 'bg-pine-50 text-pine-800' : 'text-stone-700 hover:bg-stone-100'
                      }`
                    }
                  >
                    <Icon className="h-5 w-5" />
                    {label}
                  </NavLink>
                </li>
              ))}
            </ul>
            <p className="mt-auto border-t border-stone-200 px-5 py-4 text-xs text-stone-400">
              Signed in as {profile?.full_name || user?.email}
            </p>
          </aside>
        </div>
      )}
    </>
  )
}
