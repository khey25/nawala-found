export const inputClass =
  'w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-pine-600 focus:ring-2 focus:ring-pine-600/20'

export default function Field({ label, children }) {
  return (
    <label className="block text-sm">
      <span className="mb-1.5 block font-medium text-stone-700">{label}</span>
      {children}
    </label>
  )
}
