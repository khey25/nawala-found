// Centered card used by the Log in and Sign up pages
export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="flex min-h-[calc(100svh-3.5rem)] items-center justify-center bg-stone-100 px-4 py-10">
      <div className="w-full max-w-md animate-fade-up">
        <div className="rounded-3xl bg-white p-8 shadow-sm ring-1 ring-stone-200">
          <h1 className="text-2xl font-bold tracking-tight text-stone-900">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-stone-500">{subtitle}</p>}
          <div className="mt-6">{children}</div>
        </div>
        {footer && <p className="mt-5 text-center text-sm text-stone-600">{footer}</p>}
      </div>
    </div>
  )
}
