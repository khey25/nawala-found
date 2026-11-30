import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { SCHOOL_EMAIL_DOMAIN, isSchoolEmail, normalizeEmail } from '../lib/config'
import Field, { inputClass } from '../components/Field'
import AuthLayout from '../components/AuthLayout'

const RULES = [
  { label: 'At least 8 characters', test: (p) => p.length >= 8 },
  { label: 'One uppercase letter', test: (p) => /[A-Z]/.test(p) },
  { label: 'One lowercase letter', test: (p) => /[a-z]/.test(p) },
  { label: 'One number', test: (p) => /\d/.test(p) },
  // Same symbol list Supabase checks on the server
  { label: 'One symbol (e.g. ! @ # $ %)', test: (p) => /[!@#$%^&*()_+\-=[\]{};'\\:"|<>?,./`~]/.test(p) },
  { label: 'At most 72 characters', test: (p) => p.length <= 72 },
]

export default function Signup() {
  const navigate = useNavigate()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const passed = RULES.map((r) => r.test(password))
  const strong = passed.every(Boolean)
  const matches = password.length > 0 && password === confirm

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    const cleanEmail = normalizeEmail(email)

    if (!isSchoolEmail(cleanEmail)) {
      return setError(`Only school email addresses can sign up (for example name@${SCHOOL_EMAIL_DOMAIN}).`)
    }
    if (!strong) return setError('Please meet all the password rules.')
    if (!matches) return setError('Passwords do not match.')

    setBusy(true)
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: { data: { full_name: fullName.trim() } },
    })
    setBusy(false)

    if (signUpError) return setError(signUpError.message)
    if (data.session) navigate('/')
    else navigate('/login')
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle={<>Use your school email (<span className="font-medium">@{SCHOOL_EMAIL_DOMAIN}</span>).</>}
      footer={
        <>
          Already have an account? <Link to="/login" className="font-semibold text-pine-700 hover:underline">Log in</Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Full name">
          <input className={inputClass} required autoComplete="name" maxLength={80} value={fullName} onChange={(e) => setFullName(e.target.value)} />
        </Field>
        <Field label="School email">
          <input
            type="email"
            className={inputClass}
            required
            autoComplete="email"
            placeholder={`name@${SCHOOL_EMAIL_DOMAIN}`}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>
        <Field label="Password">
          <input type="password" className={inputClass} required autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        <ul className="grid grid-cols-1 gap-x-4 gap-y-1 text-xs sm:grid-cols-2">
          {RULES.map((r, i) => (
            <li key={r.label} className={passed[i] ? 'text-pine-700' : 'text-stone-500'}>
              {passed[i] ? '✓' : '○'} {r.label}
            </li>
          ))}
        </ul>
        <Field label="Confirm password">
          <input type="password" className={inputClass} required autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        </Field>
        {confirm && !matches && <p className="text-xs text-red-600">Passwords do not match.</p>}
        {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <button disabled={busy} className="w-full rounded-full bg-pine-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-pine-800 disabled:opacity-60">
          {busy ? 'Creating…' : 'Sign up'}
        </button>
      </form>
    </AuthLayout>
  )
}
