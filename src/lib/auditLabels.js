// Turns a raw audit_logs row into a readable sentence. Private values never appear here.
export const ACTION_FILTERS = [
  { value: 'all', label: 'All actions' },
  { value: 'item_created', label: 'Item added' },
  { value: 'item_updated', label: 'Item edited' },
  { value: 'details_updated', label: 'Surrender details edited' },
  { value: 'status_claimed', label: 'Item claimed' },
  { value: 'item_deleted', label: 'Item removed' },
  { value: 'item_archived', label: 'Item archived' },
]

export function describeAction(log) {
  const item = log.item_name ? `"${log.item_name}"` : 'an item'
  const d = log.details ?? {}

  switch (log.action) {
    case 'item_created':
      return `Added ${item}`
    case 'item_updated':
      return d.old_name && d.new_name && d.old_name !== d.new_name
        ? `Renamed "${d.old_name}" to "${d.new_name}"`
        : `Edited ${item}`
    case 'details_updated':
      return `Edited surrender details of ${item}`
    case 'status_claimed':
      return d.claimant_name
        ? `Marked ${item} as claimed (claimant: ${d.claimant_name})`
        : `Marked ${item} as claimed`
    case 'status_surrendered':
      return `Moved ${item} back to Surrendered`
    case 'item_deleted':
      return d.bulk
        ? `Removed ${item} (bulk delete of ${d.batch_size} items)`
        : `Removed ${item}`
    case 'item_archived':
      return d.page
        ? `Archived ${item} (30+ days on the ${d.page === 'claimed' ? 'Claimed' : 'Surrendered'} page)`
        : `Archived ${item}`
    default:
      return log.action.replace(/_/g, ' ')
  }
}
