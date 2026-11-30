import { Link } from 'react-router-dom'

// Title block for the admin pages (Archived, Audit Logs)
export default function PageHeader({ title, subtitle, children }) {
  return (
    <div className="flex animate-fade-up flex-wrap items-end justify-between gap-4">
      <div>
        <Link to="/" className="text-sm font-medium text-pine-700 hover:underline">
          ← Back to the board
        </Link>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-stone-900">{title}</h1>
        {subtitle && <p className="mt-1 text-stone-500">{subtitle}</p>}
      </div>
      {children}
    </div>
  )
}
