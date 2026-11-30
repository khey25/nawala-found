// Soft shimmering placeholder cards shown while items load
export function SkeletonGrid({ count = 6 }) {
  return (
    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading items">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex min-h-[6.5rem] flex-col justify-between rounded-2xl bg-stone-100 p-4">
          <div className="skeleton h-4 w-2/3 animate-shimmer rounded-full" />
          <div className="skeleton h-3 w-1/2 animate-shimmer rounded-full" />
        </div>
      ))}
    </div>
  )
}

export function SkeletonRows({ rows = 6, cols = 5 }) {
  return Array.from({ length: rows }, (_, r) => (
    <tr key={r} className="border-t border-stone-100">
      {Array.from({ length: cols }, (_, c) => (
        <td key={c} className="px-4 py-3.5">
          <div className="skeleton h-3 animate-shimmer rounded-full" style={{ width: `${55 + ((r + c) % 3) * 15}%` }} />
        </td>
      ))}
    </tr>
  ))
}
