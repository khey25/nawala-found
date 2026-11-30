import { useCallback, useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { ACTION_FILTERS, describeAction } from '../lib/auditLabels'
import PageHeader from '../components/PageHeader'
import { SkeletonRows } from '../components/Skeleton'

const PAGE_SIZE = 50

export default function AuditLogs() {
  const { user, profile, loading: authLoading } = useAuth()
  const isAdmin = profile?.role === 'admin'

  const [logs, setLogs] = useState([])
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [hasMore, setHasMore] = useState(false)
  const [error, setError] = useState('')

  const fetchPage = useCallback(
    async (offset) => {
      let query = supabase
        .from('audit_logs')
        .select('id, created_at, actor_email, actor_name, action, item_name, details')
        .order('created_at', { ascending: false })
        .order('id', { ascending: false })
        .range(offset, offset + PAGE_SIZE - 1)
      if (filter !== 'all') query = query.eq('action', filter)
      return query
    },
    [filter]
  )

  // First page (and again whenever the filter changes)
  useEffect(() => {
    if (!isAdmin) return
    let cancelled = false
    fetchPage(0).then(({ data, error }) => {
      if (cancelled) return
      if (error) setError(error.message)
      else setError('')
      setLogs(data ?? [])
      setHasMore((data ?? []).length === PAGE_SIZE)
      setLoading(false)
    })
    return () => {
      cancelled = true
    }
  }, [isAdmin, fetchPage])

  async function loadMore() {
    const { data, error } = await fetchPage(logs.length)
    if (error) return setError(error.message)
    setLogs((prev) => [...prev, ...(data ?? [])])
    setHasMore((data ?? []).length === PAGE_SIZE)
  }

  // Access control: admins only
  if (authLoading) return <p className="p-8 text-stone-500">Loading…</p>
  if (!user) return <Navigate to="/login" replace />
  if (!profile) return <p className="p-8 text-stone-500">Loading…</p>
  if (!isAdmin) return <Navigate to="/" replace />

  return (
    <section className="mx-auto max-w-6xl px-4 pb-20 pt-10">
      <PageHeader title="Audit Logs" subtitle="A record of every change admins make to items.">
        <select
          value={filter}
          onChange={(e) => {
            setLoading(true)
            setFilter(e.target.value)
          }}
          className="rounded-full border border-stone-300 bg-white px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-pine-600/30"
        >
          {ACTION_FILTERS.map((f) => (
            <option key={f.value} value={f.value}>{f.label}</option>
          ))}
        </select>
      </PageHeader>

      {error && <p className="mt-6 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div className="mt-6 animate-fade-up overflow-x-auto rounded-2xl border border-stone-200 bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="bg-stone-100 text-xs uppercase tracking-wide text-stone-500">
              <th className="px-4 py-3 font-semibold">Email</th>
              <th className="px-4 py-3 font-semibold">Name</th>
              <th className="px-4 py-3 font-semibold">Date</th>
              <th className="px-4 py-3 font-semibold">Time</th>
              <th className="px-4 py-3 font-semibold">Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <SkeletonRows />
            ) : logs.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-6 text-stone-500">No log entries found.</td></tr>
            ) : (
              logs.map((log) => {
                const when = new Date(log.created_at)
                return (
                  <tr key={log.id} className="border-t border-stone-100 hover:bg-stone-50">
                    <td className="px-4 py-3">{log.actor_email || (log.action === 'item_archived' ? 'System' : '—')}</td>
                    <td className="px-4 py-3">{log.actor_name || (log.action === 'item_archived' ? 'Automatic' : '—')}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{when.toLocaleDateString([], { dateStyle: 'medium' })}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{when.toLocaleTimeString([], { timeStyle: 'medium' })}</td>
                    <td className="px-4 py-3">{describeAction(log)}</td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {hasMore && !loading && (
        <div className="mt-4 text-center">
          <button onClick={loadMore} className="rounded-full border border-stone-300 bg-white px-4 py-2 text-sm hover:bg-stone-100">
            Load more
          </button>
        </div>
      )}
    </section>
  )
}
