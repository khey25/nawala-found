// Search + sort + office filtering, shared by the Surrendered, Claimed and Archived pages.
export const DEFAULT_FILTERS = { q: '', sort: 'newest', office: 'all' }

export function applyFilters(items, { q, sort, office }, dateKey = 'event_at') {
  const needle = q.trim().toLowerCase()
  const out = items.filter((i) => {
    if (office !== 'all' && i.office !== office) return false
    if (!needle) return true
    return (
      (i.item_name || '').toLowerCase().includes(needle) ||
      (i.description || '').toLowerCase().includes(needle)
    )
  })
  const dir = sort === 'oldest' ? 1 : -1
  return [...out].sort((a, b) => dir * (new Date(a[dateKey]) - new Date(b[dateKey])))
}

export function isFiltering({ q, office }) {
  return q.trim() !== '' || office !== 'all'
}

// Flatten the joined office (admins only) onto the item
export function withOffice(row) {
  const { surrendered_private, ...rest } = row
  return { ...rest, office: (Array.isArray(surrendered_private) ? surrendered_private[0] : surrendered_private)?.office ?? null }
}
