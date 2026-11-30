// The only email domain allowed to sign up. Keep in sync with the
// allowed_email_domains table (school_email_patch.sql).
export const SCHOOL_EMAIL_DOMAIN = 'schulenetwork.edu.ch'

export function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase()
}

export function isSchoolEmail(email) {
  const e = normalizeEmail(email)
  const parts = e.split('@')
  return parts.length === 2 && parts[0].length > 0 && parts[1] === SCHOOL_EMAIL_DOMAIN
}
