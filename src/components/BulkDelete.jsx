import Modal from './Modal'

// Shown at the bottom of the screen while picking cards to delete
export function BulkBar({ count, total, onSelectAll, onClear, onCancel, onDelete }) {
  const allSelected = total > 0 && count === total
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 animate-slide-up p-4">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 rounded-2xl bg-stone-900 px-5 py-3 text-white shadow-xl">
        <p className="text-sm">
          <b>{count}</b> selected <span className="text-stone-400">· tap cards to select</span>
        </p>
        <div className="flex flex-wrap gap-2 text-sm">
          <button
            onClick={allSelected ? onClear : onSelectAll}
            className="rounded-full bg-white/10 px-4 py-1.5 hover:bg-white/20"
          >
            {allSelected ? 'Clear selection' : 'Select all'}
          </button>
          <button onClick={onCancel} className="rounded-full bg-white/10 px-4 py-1.5 hover:bg-white/20">
            Cancel
          </button>
          <button
            onClick={onDelete}
            disabled={count === 0}
            className="rounded-full bg-red-600 px-4 py-1.5 font-semibold hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Delete selected
          </button>
        </div>
      </div>
    </div>
  )
}

export function BulkConfirmModal({ count, busy, error, onCancel, onConfirm }) {
  return (
    <Modal title={`Delete ${count} item${count === 1 ? '' : 's'}?`} onClose={onCancel}>
      <p className="text-sm text-stone-600">
        This permanently removes the selected item{count === 1 ? '' : 's'} and {count === 1 ? 'its' : 'their'} private
        details. This can't be undone. Each deletion is recorded in the audit log.
      </p>
      {error && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <div className="mt-6 flex justify-end gap-2">
        <button onClick={onCancel} className="rounded-full border border-stone-300 px-4 py-2 text-sm hover:bg-stone-100">
          Cancel
        </button>
        <button
          onClick={onConfirm}
          disabled={busy}
          className="rounded-full bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-60"
        >
          {busy ? 'Deleting…' : `Yes, delete ${count}`}
        </button>
      </div>
    </Modal>
  )
}
