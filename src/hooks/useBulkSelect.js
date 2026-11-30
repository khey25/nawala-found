import { useState } from 'react'
import { supabase } from '../lib/supabase'

// Selection + deletion logic shared by the Surrendered, Claimed and Archived pages.
export function useBulkSelect(visibleItems, onDeleted) {
  const [active, setActive] = useState(false)
  const [selected, setSelected] = useState(() => new Set())
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  // Only count items that are actually on screen (e.g. after changing a filter)
  const selectedIds = visibleItems.filter((i) => selected.has(i.id)).map((i) => i.id)

  function start() {
    setActive(true)
  }

  function cancel() {
    setActive(false)
    setSelected(new Set())
    setConfirming(false)
    setError('')
  }

  function toggle(id) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function selectAll() {
    setSelected(new Set(visibleItems.map((i) => i.id)))
  }

  function clear() {
    setSelected(new Set())
  }

  async function deleteSelected() {
    if (selectedIds.length === 0) return
    const count = selectedIds.length
    setBusy(true)
    setError('')
    const { error } = await supabase.rpc('bulk_delete_items', { p_ids: selectedIds })
    setBusy(false)
    if (error) return setError(error.message)
    cancel()
    onDeleted(count)
  }

  return {
    active, selected, selectedIds, confirming, busy, error,
    start, cancel, toggle, selectAll, clear, deleteSelected,
    openConfirm: () => setConfirming(true),
    closeConfirm: () => {
      setConfirming(false)
      setError('')
    },
  }
}
