import { createContext, useCallback, useContext, useRef, useState } from 'react'

const ToastContext = createContext(() => {})

// Small message at the bottom of the screen ("Item added", "Item claimed", ...)
export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null) // { id, message, leaving }
  const timers = useRef([])

  const show = useCallback((message) => {
    timers.current.forEach(clearTimeout)
    const id = Date.now()
    setToast({ id, message, leaving: false })
    timers.current = [
      setTimeout(() => setToast((t) => (t?.id === id ? { ...t, leaving: true } : t)), 2600),
      setTimeout(() => setToast((t) => (t?.id === id ? null : t)), 2900),
    ]
  }, [])

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex justify-center px-4">
        {toast && (
          <div
            key={toast.id}
            className={`flex items-center gap-2 rounded-full bg-stone-900 px-5 py-2.5 text-sm font-medium text-white shadow-lg ${
              toast.leaving ? 'animate-toast-out' : 'animate-fade-up'
            }`}
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-pine-500 text-xs">✓</span>
            {toast.message}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  return useContext(ToastContext)
}
