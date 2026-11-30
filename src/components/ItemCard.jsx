import { formatDateTime } from '../lib/format'
import { LockIcon } from './Icons'

export default function ItemCard({ item, label, when, note, locked, selectMode, selected, onClick, index = 0 }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={selectMode ? Boolean(selected) : undefined}
      // cards rise in one after another (capped so long lists don't wait)
      style={{ animationDelay: `${Math.min(index, 12) * 45}ms` }}
      className={`relative flex min-h-[6.5rem] animate-fade-up flex-col justify-between rounded-2xl p-4 text-left transition duration-200 ${
        selected
          ? 'bg-red-50 ring-2 ring-red-500'
          : 'bg-stone-100 hover:-translate-y-0.5 hover:bg-white hover:shadow-lg hover:ring-1 hover:ring-stone-200'
      }`}
    >
      {selectMode && (
        <span
          className={`absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-md border text-xs ${
            selected ? 'border-red-600 bg-red-600 text-white' : 'border-stone-300 bg-white'
          }`}
        >
          {selected ? '✓' : ''}
        </span>
      )}
      <div>
        <h3 className="line-clamp-2 pr-7 font-semibold text-stone-800">{item.item_name}</h3>
        {note && <p className="mt-1 text-xs text-stone-500">{note}</p>}
      </div>
      <div className="mt-3 flex items-center justify-between gap-2 text-xs text-stone-500">
        <span>
          <span className="mr-1.5 rounded-full bg-white px-2 py-0.5 font-medium text-stone-600">{label}</span>
          {formatDateTime(when ?? item.event_at)}
        </span>
        {locked && <LockIcon className="h-4 w-4 shrink-0 text-stone-400" aria-label="Log in to view details" />}
      </div>
    </button>
  )
}
