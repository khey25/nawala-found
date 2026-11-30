import { useCallback, useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import ItemCard from '../components/ItemCard'
import ItemDetailsModal from '../components/ItemDetailsModal'
import { BulkBar, BulkConfirmModal } from '../components/BulkDelete'
import { FabStack, Fab } from '../components/Fab'
import { TrashIcon } from '../components/Icons'
import { SkeletonGrid } from '../components/Skeleton'
import { useToast } from '../components/Toast'
import PageHeader from '../components/PageHeader'
import { useBulkSelect } from '../hooks/useBulkSelect'
import FilterBar from '../components/FilterBar'
import { OFFICES } from '../lib/offices'
import { DEFAULT_FILTERS, applyFilters, isFiltering, withOffice } from '../lib/filters'

const FILTERS = [
  { value: 'all', label: 'All archived items' },
  { value: 'surrendered', label: 'From the Surrendered page' },
  { value: 'claimed', label: 'From the Claimed page' },
]

export default function ArchivedPage() {
  const { user, profile, loading: authLoading } = useAuth()
  const isAdmin = profile?.role === 'admin'

  const [items, setItems] = useState([])
  const [filter, setFilter] = useState('all')
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)
  const toast = useToast()

  const load = useCallback(async () => {
    // Make sure anything past 30 days is archived before we list
    await supabase.rpc('archive_stale_items')
    const { data, error } = await supabase
      .from('surrendered_items')
      .select('id, item_name, description, status, surrendered_at, claimed_at, placed_at, archived_at, surrendered_private(office)')
      .not('archived_at', 'is', null)
      .order('archived_at', { ascending: false })
    if (error) setError(error.message)
    setItems(
      (data ?? []).map(withOffice).map((i) => ({
        ...i,
        // the date shown inside the details modal is the original one
        event_at: i.status === 'claimed' ? i.claimed_at : i.surrendered_at,
      }))
    )
    setLoading(false)
  }, [])

  useEffect(() => {
    if (isAdmin) load()
  }, [isAdmin, load])

  const byPage = items.filter((i) => filter === 'all' || i.status === filter)
  // Archived items are sorted by the day they were archived
  const visible = applyFilters(byPage, filters, 'archived_at')
  const officeOptions = [...new Set([...OFFICES, ...items.map((i) => i.office).filter(Boolean)])]
  const bulk = useBulkSelect(visible, (n) => {
    toast(`${n} item${n === 1 ? '' : 's'} deleted`)
    load()
  })

  // Access control: admins only
  if (authLoading) return <p className="p-8 text-stone-500">Loading…</p>
  if (!user) return <Navigate to="/login" replace />
  if (!profile) return <p className="p-8 text-stone-500">Loading…</p>
  if (!isAdmin) return <Navigate to="/" replace />

  return (
    <section className="mx-auto max-w-6xl px-4 pb-36 pt-10">
      <PageHeader
        title="Archived Items"
        subtitle="Items that stayed on the Surrendered or Claimed page for 30 days or more. For admin reference only."
      />

      {bulk.active && (
        <BulkBar
          count={bulk.selectedIds.length}
          total={visible.length}
          onSelectAll={bulk.selectAll}
          onClear={bulk.clear}
          onCancel={bulk.cancel}
          onDelete={bulk.openConfirm}
        />
      )}

      {!loading && items.length > 0 && !bulk.active && (
        <FilterBar
          filters={filters}
          onChange={setFilters}
          offices={officeOptions}
          shown={visible.length}
          total={byPage.length}
          sortLabels={{ newest: 'Recently archived first', oldest: 'Archived longest ago first' }}
        >
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            aria-label="Which page it came from"
            className="min-w-0 flex-1 rounded-full border-0 bg-white px-3 py-2 text-sm text-stone-700 outline-none focus:ring-2 focus:ring-pine-600/30 sm:flex-none"
          >
            {FILTERS.map((f) => (
              <option key={f.value} value={f.value}>{f.label}</option>
            ))}
          </select>
        </FilterBar>
      )}

      {error && <p className="mt-6 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {loading ? (
        <SkeletonGrid />
      ) : visible.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-stone-300 p-8 text-center text-sm text-stone-500">
          {isFiltering(filters) ? 'No items match your search or filters.' : 'Nothing archived yet.'}
        </p>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((item, index) => (
            <ItemCard
              key={item.id}
              index={index}
              item={item}
              label="Archived"
              when={item.archived_at}
              note={`From the ${item.status === 'claimed' ? 'Claimed' : 'Surrendered'} page`}
              selectMode={bulk.active}
              selected={bulk.selected.has(item.id)}
              onClick={() => (bulk.active ? bulk.toggle(item.id) : setSelected(item))}
            />
          ))}
        </div>
      )}

      {!bulk.active && visible.length > 0 && (
        <FabStack>
          <Fab label="Bulk delete" onClick={bulk.start}>
            <TrashIcon className="h-6 w-6 group-hover:animate-wiggle" />
          </Fab>
        </FabStack>
      )}

      {selected && (
        <ItemDetailsModal
          item={selected}
          isAdmin={isAdmin}
          onClose={() => setSelected(null)}
          onChanged={(what) => {
            if (what === 'removed') toast('Item removed')
            setSelected(null)
            load()
          }}
        />
      )}

      {bulk.confirming && (
        <BulkConfirmModal
          count={bulk.selectedIds.length}
          busy={bulk.busy}
          error={bulk.error}
          onCancel={bulk.closeConfirm}
          onConfirm={bulk.deleteSelected}
        />
      )}
    </section>
  )
}
