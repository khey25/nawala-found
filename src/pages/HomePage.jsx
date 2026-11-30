import { useSearchParams } from 'react-router-dom'
import ItemsSection from '../components/ItemsSection'
import { ChevronDownIcon } from '../components/Icons'

const TABS = [
  { value: 'surrendered', label: 'Surrendered' },
  { value: 'claimed', label: 'Claimed' },
]

function Hero() {
  function scrollToBoard() {
    document.getElementById('board')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    // Put your photo at public/hero.jpg. Until then the grey background shows.
    <section
      className="relative flex min-h-[calc(100svh-3.5rem)] items-center justify-center overflow-hidden bg-stone-500 bg-cover bg-center"
      style={{ backgroundImage: "url('/hero.jpg')" }}
    >
      <div className="absolute inset-0 bg-black/35" />
      <div className="relative px-6 text-center text-white">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white/80 sm:text-sm">
          Nawala'tFound · School Lost and Found
        </p>
        <h1 className="mt-4 text-4xl font-extrabold uppercase leading-[1.05] tracking-tight drop-shadow sm:text-6xl">
          Welcome to
          <br />
          Schule Lauterbrunnen
        </h1>
        <p className="mx-auto mt-5 max-w-md text-white/85">
          Lost something at school? See what has been handed in to our offices.
        </p>
      </div>
      <button
        onClick={scrollToBoard}
        className="absolute bottom-6 left-1/2 flex -translate-x-1/2 flex-col items-center gap-1 text-xs font-medium text-white/85 hover:text-white"
      >
        Scroll down
        <ChevronDownIcon className="h-5 w-5 animate-bounce" />
      </button>
    </section>
  )
}

export default function HomePage() {
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') === 'claimed' ? 'claimed' : 'surrendered'

  function choose(value) {
    setParams(value === 'claimed' ? { tab: 'claimed' } : {}, { replace: true })
  }

  return (
    <>
      <Hero />
      <section id="board" className="mx-auto max-w-6xl scroll-mt-14 px-4 pb-36 pt-12">
        <div role="tablist" aria-label="Item lists" className="flex justify-center gap-3">
          {TABS.map((t) => (
            <button
              key={t.value}
              role="tab"
              aria-selected={tab === t.value}
              onClick={() => choose(t.value)}
              className={`rounded-full px-7 py-2.5 text-sm font-bold uppercase tracking-wide transition sm:px-10 ${
                tab === t.value
                  ? 'bg-pine-700 text-white shadow-sm'
                  : 'bg-stone-200 text-stone-700 hover:bg-stone-300'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <ItemsSection key={tab} status={tab} />
      </section>
    </>
  )
}
