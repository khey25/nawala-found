import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { OFFICES, OTHER_OFFICE } from '../lib/offices'
import { nowForInput } from '../lib/format'
import Modal from './Modal'
import Field, { inputClass } from './Field'

export default function AddItemModal({ onClose, onSaved }) {
  const [form, setForm] = useState({
    item_name: '',
    description: '',
    surrenderer_name: '',
    surrenderer_contact: '',
    surrenderer_email: '',
    office: OFFICES[0],
    other_office: '',
    surrendered_at: nowForInput(),
  })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    const office = form.office === OTHER_OFFICE ? form.other_office.trim() : form.office
    if (!office) return setError('Please type the office name.')

    setBusy(true)
    const { data: item, error: itemError } = await supabase
      .from('surrendered_items')
      .insert({
        item_name: form.item_name.trim(),
        description: form.description.trim() || null,
        surrendered_at: new Date(form.surrendered_at).toISOString(),
      })
      .select('id')
      .single()

    if (itemError) {
      setBusy(false)
      return setError(itemError.message)
    }

    const { error: privateError } = await supabase.from('surrendered_private').insert({
      item_id: item.id,
      office,
      surrenderer_name: form.surrenderer_name.trim(),
      surrenderer_contact: form.surrenderer_contact.trim(),
      surrenderer_email: form.surrenderer_email.trim(),
    })

    if (privateError) {
      // Roll back so we never keep an item without its private details
      await supabase.from('surrendered_items').delete().eq('id', item.id)
      setBusy(false)
      return setError(privateError.message)
    }

    setBusy(false)
    onSaved()
  }

  return (
    <Modal title="Add surrendered item" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3">
        {error && <p className="rounded-xl bg-red-50 p-2 text-sm text-red-700">{error}</p>}

        <Field label="Item name">
          <input required maxLength={100} value={form.item_name} onChange={set('item_name')} className={inputClass} />
        </Field>
        <Field label="Description">
          <textarea rows={3} maxLength={1000} value={form.description} onChange={set('description')} className={inputClass} />
        </Field>
        <Field label="Name of the surrenderer">
          <input required maxLength={100} value={form.surrenderer_name} onChange={set('surrenderer_name')} className={inputClass} />
        </Field>
        <Field label="Contact information">
          <input required maxLength={50} value={form.surrenderer_contact} onChange={set('surrenderer_contact')} className={inputClass} />
        </Field>
        <Field label="Email of the surrenderer">
          <input required type="email" maxLength={254} value={form.surrenderer_email} onChange={set('surrenderer_email')} className={inputClass} />
        </Field>
        <Field label="Office where it is held">
          <select value={form.office} onChange={set('office')} className={inputClass}>
            {[...OFFICES, OTHER_OFFICE].map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </Field>
        {form.office === OTHER_OFFICE && (
          <Field label="Office name">
            <input required maxLength={100} value={form.other_office} onChange={set('other_office')} className={inputClass} />
          </Field>
        )}
        <Field label="Date and time surrendered">
          <input required type="datetime-local" value={form.surrendered_at} onChange={set('surrendered_at')} className={inputClass} />
        </Field>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded-full border border-stone-300 px-4 py-2 text-sm hover:bg-stone-100">
            Cancel
          </button>
          <button disabled={busy} className="rounded-full bg-pine-700 px-4 py-2 text-sm text-white hover:bg-pine-800 disabled:opacity-60">
            {busy ? 'Saving…' : 'Add item'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
