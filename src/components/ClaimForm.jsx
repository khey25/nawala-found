import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { nowForInput } from '../lib/format'
import Field, { inputClass } from './Field'

export default function ClaimForm({ item, onCancel, onDone }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    contact: '',
    id_number: '',
    claimed_at: nowForInput(),
  })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    const { error } = await supabase.rpc('claim_item', {
      p_item_id: item.id,
      p_name: form.name,
      p_email: form.email,
      p_contact: form.contact,
      p_id_number: form.id_number,
      p_claimed_at: new Date(form.claimed_at).toISOString(),
    })
    setBusy(false)
    if (error) return setError(error.message)
    onDone()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <p className="text-sm text-stone-600">
        Enter the claimant's details. The item moves to the Claimed page once you confirm.
      </p>
      {error && <p className="rounded-xl bg-red-50 p-2 text-sm text-red-700">{error}</p>}

      <Field label="Claimant's full name">
        <input required maxLength={100} value={form.name} onChange={set('name')} className={inputClass} />
      </Field>
      <Field label="Email">
        <input required type="email" maxLength={254} value={form.email} onChange={set('email')} className={inputClass} />
      </Field>
      <Field label="Contact number">
        <input required maxLength={50} value={form.contact} onChange={set('contact')} className={inputClass} />
      </Field>
      <Field label="Student/Staff ID number">
        <input required maxLength={50} value={form.id_number} onChange={set('id_number')} className={inputClass} />
      </Field>
      <Field label="Date and time claimed">
        <input required type="datetime-local" value={form.claimed_at} onChange={set('claimed_at')} className={inputClass} />
      </Field>

      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onCancel} className="rounded-full border border-stone-300 px-4 py-2 text-sm hover:bg-stone-100">
          Back
        </button>
        <button disabled={busy} className="rounded-full bg-pine-700 px-4 py-2 text-sm text-white hover:bg-pine-800 disabled:opacity-60">
          {busy ? 'Saving…' : 'Confirm claim'}
        </button>
      </div>
    </form>
  )
}
