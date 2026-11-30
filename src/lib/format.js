// Shows a date and time the way the viewer's browser prefers.
export function formatDateTime(value) {
  if (!value) return '—'
  return new Date(value).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })
}

// Current date/time in the format <input type="datetime-local"> expects.
export function nowForInput() {
  const d = new Date()
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 16)
}

// Items move to the Archive this many days after landing on their current page.
export const ARCHIVE_AFTER_DAYS = 30

export function archiveDate(placedAt) {
  return new Date(new Date(placedAt).getTime() + ARCHIVE_AFTER_DAYS * 24 * 60 * 60 * 1000)
}
