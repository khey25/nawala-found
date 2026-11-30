import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { formatDateTime, archiveDate } from '../lib/format'
import Modal from './Modal'
import ClaimForm from './ClaimForm'

function Detail({ label, value }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-stone-400">{label}</dt>
      <dd className="text-sm text-stone-800">{value || '—'}</dd>
    </div>
  )
}

export default function ItemDetailsModal({ item, isAdmin, onClose, onChanged }) {
  const claimed = item.status === 'claimed'
  const archived = Boolean(item.archived_at)
  const [mode, setMode] = useState('view') // 'view' | 'claim' | 'remove'
  const [details, setDetails] = useState(null) // admin-only private details
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  // Contact details are cleared automatically once an item is archived
  const priv = (value) => value || (archived ? 'Removed for privacy when archived' : null)

  useEffect(() => {
    if (!isAdmin) return
    supabase
      .from('surrendered_private')
      .select('*')
      .eq('item_id', item.id)
      .maybeSingle()
      .then(({ data }) => setDetails(data))
  }, [isAdmin, item.id])

  async function handleRemove() {
    setBusy(true)
    setError('')
    const { data, error } = await supabase
      .from('surrendered_items')
      .delete()
      .eq('id', item.id)
      .select('id')
    setBusy(false)
    if (error) return setError(error.message)
    if (!data?.length) return setError('Could not remove this item.')
    onChanged('removed')
  }

  if (mode === 'claim') {
    return (
      <Modal title={`Claim: ${item.item_name}`} onClose={onClose}>
        <ClaimForm item={item} onCancel={() => setMode('view')} onDone={() => onChanged('claimed')} />
      </Modal>
    )
  }

  return (
    <Modal title={item.item_name} onClose={onClose}>
      <dl className="space-y-3">
        <Detail
          label={claimed ? 'Date and time claimed' : 'Date and time surrendered'}
          value={formatDateTime(item.event_at)}
        />
        <Detail label="Description" value={item.description || 'No description provided.'} />
        {isAdmin && archived && (
          <>
            <Detail label="Archived on" value={formatDateTime(item.archived_at)} />
            <Detail label="Was on the" value={claimed ? 'Claimed page' : 'Surrendered page'} />
          </>
        )}
        {isAdmin && !archived && item.placed_at && (
          <Detail label="Moves to the Archive on" value={formatDateTime(archiveDate(item.placed_at))} />
        )}

        {isAdmin && details && (
          <>
            <hr className="border-stone-200" />
            <p className="text-xs font-semibold uppercase text-pine-700">Admin only: surrender details</p>
            <Detail label="Held at" value={details.office} />
            <Detail label="Surrendered by" value={details.surrenderer_name} />
            <Detail label="Contact" value={priv(details.surrenderer_contact)} />
            <Detail label="Email" value={priv(details.surrenderer_email)} />
            {claimed && (
              <>
                <hr className="border-stone-200" />
                <p className="text-xs font-semibold uppercase text-pine-700">Admin only: claimant details</p>
                <Detail label="Claimed by" value={details.claimant_name} />
                <Detail label="Email" value={priv(details.claimant_email)} />
                <Detail label="Contact" value={priv(details.claimant_contact)} />
                <Detail label="Student/Staff ID number" value={priv(details.claimant_id_number)} />
              </>
            )}
          </>
        )}
      </dl>

      {error && <p className="mt-4 rounded-xl bg-red-50 p-2 text-sm text-red-700">{error}</p>}

      {isAdmin && !claimed && !archived && mode === 'view' && (
        <div className="mt-6 flex justify-end gap-2">
          <button onClick={() => setMode('remove')} className="rounded-full border border-red-300 px-4 py-2 text-sm text-red-700 hover:bg-red-50">
            Remove
          </button>
          <button onClick={() => setMode('claim')} className="rounded-full bg-pine-700 px-4 py-2 text-sm text-white hover:bg-pine-800">
            To be claimed
          </button>
        </div>
      )}

      {mode === 'remove' && (
        <div className="mt-6 rounded-full border border-red-200 bg-red-50 p-4">
          <p className="text-sm text-red-800">Remove this item permanently? This can't be undone.</p>
          <div className="mt-3 flex justify-end gap-2">
            <button onClick={() => setMode('view')} className="rounded-full border border-stone-300 bg-white px-4 py-2 text-sm hover:bg-stone-100">
              Cancel
            </button>
            <button onClick={handleRemove} disabled={busy} className="rounded-full bg-red-700 px-4 py-2 text-sm text-white hover:bg-red-800 disabled:opacity-60">
              {busy ? 'Removing…' : 'Yes, remove'}
            </button>
          </div>
        </div>
      )}
    </Modal>
  )
}
