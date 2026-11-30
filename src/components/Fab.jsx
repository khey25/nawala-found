// Floating round buttons, bottom-right corner (admins only)
export function FabStack({ children }) {
  return <div className="fixed bottom-6 right-6 z-30 flex animate-scale-in flex-col items-center gap-3">{children}</div>
}

export function Fab({ label, onClick, tone = 'stone', children }) {
  const tones = {
    stone: 'bg-stone-600 hover:bg-red-700',
    pine: 'bg-pine-700 hover:bg-pine-800',
  }
  return (
    <button
      onClick={onClick}
      title={label}
      aria-label={label}
      className={`group flex h-14 w-14 items-center justify-center rounded-full text-white shadow-lg shadow-black/20 transition hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine-600 ${tones[tone]}`}
    >
      {children}
    </button>
  )
}
