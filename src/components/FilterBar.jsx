import { DEFAULT_FILTERS, isFiltering } from '../lib/filters'
import { SearchIcon } from './Icons'

const select = 'min-w-0 flex-1 rounded-full border-0 bg-white px-3 py-2 text-sm sm:flex-none text-stone-700 outline-none focus:ring-2 focus:ring-pine-600/30'

// offices === null hides the office filter (it is admin-only information).
// children = extra dropdowns (used by the Archived page).
export default function FilterBar({ filters, onChange, offices, shown, total, sortLabels, children }) {
  const set = (key) => (e) => onChange({ ...filters, [key]: e.target.value })
  const labels = sortLabels ?? { newest: 'Newest first', oldest: 'Oldest first' }

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center gap-2 rounded-3xl bg-stone-200/70 p-1.5 sm:flex-nowrap sm:rounded-full">
        <label className="flex min-w-0 flex-1 basis-full items-center gap-2 pl-3 sm:basis-auto">
          <SearchIcon className="h-5 w-5 shrink-0 text-stone-500" />
          <input
            type="search"
            value={filters.q}
            onChange={set('q')}
            placeholder="Search items or descriptions"
            aria-label="Search items"
            className="w-full min-w-0 bg-transparent py-2 text-sm outline-none placeholder:text-stone-500"
          />
        </label>
        <div className="flex w-full gap-1.5 sm:w-auto">
          {children}
          <select value={filters.sort} onChange={set('sort')} aria-label="Sort order" className={select}>
            <option value="newest">{labels.newest}</option>
            <option value="oldest">{labels.oldest}</option>
          </select>
          {offices && (
            <select value={filters.office} onChange={set('office')} aria-label="Filter by office" className={`${select} sm:max-w-[14rem]`}>
              <option value="all">All offices</option>
              {offices.map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          )}
        </div>
      </div>
      {isFiltering(filters) && (
        <p className="mt-2 px-3 text-sm text-stone-500">
          Showing {shown} of {total} ·{' '}
          <button type="button" onClick={() => onChange({ ...DEFAULT_FILTERS, sort: filters.sort })} className="font-medium text-pine-700 hover:underline">
            Clear filters
          </button>
        </p>
      )}
    </div>
  )
}
