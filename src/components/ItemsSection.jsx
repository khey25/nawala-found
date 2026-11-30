import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import ItemCard from './ItemCard'
import ItemDetailsModal from './ItemDetailsModal'
import AddItemModal from './AddItemModal'
import Modal from './Modal'
import FilterBar from './FilterBar'
import { BulkBar, BulkConfirmModal } from './BulkDelete'
import { FabStack, Fab } from './Fab'
import { PlusIcon, TrashIcon } from './Icons'
import { SkeletonGrid } from './Skeleton'
import { useToast } from './Toast'
import { useBulkSelect } from '../hooks/useBulkSelect'
import { OFFICES } from '../lib/offices'
import { DEFAULT_FILTERS, applyFilters, isFiltering, withOffice } from '../lib/filters'

// Short confirmation messages
const deletedMessage = (n) => `${n} item${n === 1 ? '' : 's'} deleted`
const CHANGE_MESSAGES = { claimed: 'Item claimed', removed: 'Item removed' }

const COPY = {
  surrendered: {
    subtitle: 'Items handed in at a school office, waiting for their owners.',
    label: 'Surrendered',
    empty: 'No surrendered items right now.',
  },
  claimed: {
    subtitle: 'Items that have been returned to their owners.',
    label: 'Claimed',
    empty: 'No claimed items yet.',
  },
}

// The list under the Surrendered / Claimed tabs on the home page
export default function ItemsSection({ status }) {
  const { user, profile } = useAuth()
  const userId = user?.id
  const isAdmin = profile?.role === 'admin'
  const copy = COPY[status]
  const isClaimed = status === 'claimed'

  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)
  const [adding, setAdding] = useState(false)
  const [showLocked, setShowLocked] = useState(false)
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const toast = useToast()

  const load = useCallback(async () => {
    setError('')
    if (userId) {
      // Admins opening the site also trigger the 30-day archive sweep
      if (isAdmin) await supabase.rpc('archive_stale_items')

      // Logged-in users: every live item, including descriptions
      const { data, error } = await supabase
        .from('surrendered_items')
        .select(
          'id, item_name, description, status, surrendered_at, claimed_at, placed_at, archived_at' +
            (isAdmin ? ', surrendered_private(office)' : '')
        )
        .eq('status', status)
        .is('archived_at', null)
        .order(isClaimed ? 'claimed_at' : 'surrendered_at', { ascending: false })
      if (error) setError(error.message)
      setItems(
        (data ?? []).map(withOffice).map((i) => ({
          ...i,
          event_at: isClaimed ? i.claimed_at : i.surrendered_at,
        }))
      )
    } else {
      // Guests: only the 5 most recent, name + date/time only
      const { data, error } = await supabase.rpc('guest_items', { p_status: status })
      if (error) setError(error.message)
      setItems(data ?? [])
    }
    setLoading(false)
  }, [userId, isAdmin, status, isClaimed])

  useEffect(() => {
    load()
  }, [load])

  // Search / sort / office filter apply to what logged-in users can see
  const visible = userId ? applyFilters(items, filters) : items
  const officeOptions = isAdmin
    ? [...new Set([...OFFICES, ...items.map((i) => i.office).filter(Boolean)])]
    : null
  const bulk = useBulkSelect(visible, (n) => {
    toast(deletedMessage(n))
    load()
  })

  function handleOpen(item) {
    if (!userId) return setShowLocked(true)
    setSelected(item)
  }

  function handleChanged(what) {
    if (CHANGE_MESSAGES[what]) toast(CHANGE_MESSAGES[what])
    setSelected(null)
    setAdding(false)
    load()
  }

  return (
    <div>
      <p className="mt-4 text-center text-sm text-stone-500">{copy.subtitle}</p>

      {userId && !loading && items.length > 0 && !bulk.active && (
        <FilterBar
          filters={filters}
          onChange={setFilters}
          offices={officeOptions}
          shown={visible.length}
          total={items.length}
        />
      )}

      {error && <p className="mt-6 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {loading ? (
        <SkeletonGrid count={userId ? 6 : 5} />
      ) : visible.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-stone-300 p-8 text-center text-sm text-stone-500">
          {isFiltering(filters) ? 'No items match your search or filters.' : copy.empty}
        </p>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((item, index) => (
            <ItemCard
              key={item.id}
              index={index}
              item={item}
              label={copy.label}
              locked={!userId}
              selectMode={bulk.active}
              selected={bulk.selected.has(item.id)}
              onClick={() => (bulk.active ? bulk.toggle(item.id) : handleOpen(item))}
            />
          ))}
        </div>
      )}

      {!userId && !loading && (
        <div className="mx-auto mt-10 max-w-xl animate-fade-up rounded-2xl bg-pine-50 p-6 text-center" style={{ animationDelay: '300ms' }}>
          <p className="font-semibold text-pine-900">You're seeing the 5 most recent items only.</p>
          <p className="mt-1 text-sm text-pine-800">
            Sign up with your school email to see every item and open its details.
          </p>
          <div className="mt-4 flex justify-center gap-2">
            <Link to="/signup" className="rounded-full bg-pine-700 px-5 py-2 text-sm font-semibold text-white hover:bg-pine-800">
              Sign up
            </Link>
            <Link to="/login" className="rounded-full border border-pine-700 px-5 py-2 text-sm font-semibold text-pine-800 hover:bg-pine-100">
              Log in
            </Link>
          </div>
        </div>
      )}

      {/* Floating admin buttons: bulk delete, and add (Surrendered tab only) */}
      {isAdmin && !bulk.active && (
        <FabStack>
          {visible.length > 0 && (
            <Fab label="Bulk delete" onClick={bulk.start}>
              <TrashIcon className="h-6 w-6 group-hover:animate-wiggle" />
            </Fab>
          )}
          {!isClaimed && (
            <Fab label="Add surrendered item" tone="pine" onClick={() => setAdding(true)}>
              <PlusIcon className="h-6 w-6 transition-transform duration-300 group-hover:rotate-90" />
            </Fab>
          )}
        </FabStack>
      )}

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

      {bulk.confirming && (
        <BulkConfirmModal
          count={bulk.selectedIds.length}
          busy={bulk.busy}
          error={bulk.error}
          onCancel={bulk.closeConfirm}
          onConfirm={bulk.deleteSelected}
        />
      )}

      {showLocked && (
        <Modal title="Log in to see details" onClose={() => setShowLocked(false)}>
          <p className="text-sm text-stone-600">
            Item details are available to registered students and staff. Sign up or log in to continue.
          </p>
          <div className="mt-6 flex justify-end gap-2">
            <Link to="/login" className="rounded-full border border-stone-300 px-4 py-2 text-sm hover:bg-stone-100">
              Log in
            </Link>
            <Link to="/signup" className="rounded-full bg-pine-700 px-4 py-2 text-sm font-semibold text-white hover:bg-pine-800">
              Sign up
            </Link>
          </div>
        </Modal>
      )}

      {selected && (
        <ItemDetailsModal
          item={selected}
          isAdmin={isAdmin}
          onClose={() => setSelected(null)}
          onChanged={handleChanged}
        />
      )}

      {adding && (
        <AddItemModal
          onClose={() => setAdding(false)}
          onSaved={() => {
            toast('Item added')
            handleChanged()
          }}
        />
      )}
    </div>
  )
}
