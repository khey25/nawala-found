import { useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import ItemsSection from '../components/ItemsSection'
import { ChevronDownIcon } from '../components/Icons'

const TABS = [
  { value: 'surrendered', label: 'Surrendered' },
  { value: 'claimed', label: 'Claimed' },
]

// How far the photo and the text drift (in pixels) when the cursor reaches an edge
const IMAGE_SHIFT = 24
const TEXT_SHIFT = 8

// Parallax: the photo drifts against the cursor and the text drifts with it.
// - Starts moving on its own as soon as the page opens (a slow idle drift).
// - Follows the cursor anywhere in the window, not only over the photo.
// - Goes back to the idle drift when the cursor leaves the window.
// - Phones (no cursor) get the idle drift only. Off completely for reduced motion.
function useParallax(sectionRef, imageRef, textRef) {
  useEffect(() => {
    const section = sectionRef.current
    const image = imageRef.current
    const text = textRef.current
    if (!section || !image || !text) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let cursor = null // { x, y } from -1 to 1, or null when there is no cursor in the window
    const current = { x: 0, y: 0 }
    let frame = 0
    let visible = true

    function tick(time) {
      // where the photo should head: the cursor, or a slow figure-of-eight drift
      const target = cursor ?? {
        x: Math.sin(time / 3200) * 0.6,
        y: Math.sin(time / 2300) * 0.4,
      }
      // ease towards the target so the movement feels smooth, not jumpy
      current.x += (target.x - current.x) * 0.06
      current.y += (target.y - current.y) * 0.06
      // the photo is 10% bigger, so it has 5% spare on each side: never move further than that
      const shift = Math.min(IMAGE_SHIFT, section.offsetWidth * 0.045, section.offsetHeight * 0.045)
      image.style.transform = `translate3d(${-current.x * shift}px, ${-current.y * shift}px, 0) scale(1.1)`
      text.style.transform = `translate3d(${current.x * TEXT_SHIFT}px, ${current.y * TEXT_SHIFT}px, 0)`
      frame = visible ? requestAnimationFrame(tick) : 0
    }
    const start = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }

    function onMove(e) {
      // -1 (left/top edge of the window) .. 1 (right/bottom edge)
      cursor = { x: (e.clientX / window.innerWidth - 0.5) * 2, y: (e.clientY / window.innerHeight - 0.5) * 2 }
    }
    function onLeaveWindow(e) {
      if (!e.relatedTarget) cursor = null
    }

    // Only animate while the hero is on screen (saves battery once you scroll to the board)
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) start()
    })
    observer.observe(section)

    window.addEventListener('mousemove', onMove)
    document.addEventListener('mouseout', onLeaveWindow)
    start()
    return () => {
      observer.disconnect()
      window.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseout', onLeaveWindow)
      cancelAnimationFrame(frame)
    }
  }, [sectionRef, imageRef, textRef])
}

function Hero() {
  const sectionRef = useRef(null)
  const imageRef = useRef(null)
  const textRef = useRef(null)
  useParallax(sectionRef, imageRef, textRef)

  function scrollToBoard() {
    document.getElementById('board')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-[calc(100svh-3.5rem)] items-center justify-center overflow-hidden bg-stone-500"
    >
      {/* Put your photo at public/hero.jpg. Until then the grey background shows.
          Slightly enlarged (scale 1.1) so the edges never show while it moves. */}
      <div
        ref={imageRef}
        aria-hidden="true"
        className="absolute inset-0 scale-110 bg-cover bg-center will-change-transform"
        style={{ backgroundImage: "url('/hero.jpg')" }}
      />
      <div className="absolute inset-0 bg-black/35" />
      <div ref={textRef} className="relative px-6 text-center text-white will-change-transform">
        {/* Entrance: the three lines fade up one after another */}
        <p className="animate-fade-up text-xs font-semibold uppercase tracking-[0.3em] text-white/80 sm:text-sm" style={{ animationDelay: '150ms' }}>
          Nawala'tFound · School Lost and Found
        </p>
        <h1 className="mt-4 animate-fade-up text-4xl font-extrabold uppercase leading-[1.05] tracking-tight drop-shadow sm:text-6xl" style={{ animationDelay: '300ms', animationDuration: '0.8s' }}>
          Welcome to
          <br />
          Schule Lauterbrunnen
        </h1>
        <p className="mx-auto mt-5 max-w-md animate-fade-up text-white/85" style={{ animationDelay: '550ms' }}>
          Lost something at school? See what has been handed in to our offices.
        </p>
      </div>
      <button
        onClick={scrollToBoard}
        className="absolute bottom-6 left-1/2 flex -translate-x-1/2 animate-fade-in flex-col items-center gap-1 text-xs font-medium text-white/85 hover:text-white"
        style={{ animationDelay: '1000ms', animationDuration: '0.8s' }}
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
        {/* Tabs: the green highlight slides between the two pills */}
        <div className="relative mx-auto w-fit">
          {/* grey pill backgrounds */}
          <div aria-hidden="true" className="absolute inset-0 grid grid-cols-2 gap-3">
            <span className="rounded-full bg-stone-200" />
            <span className="rounded-full bg-stone-200" />
          </div>
          {/* sliding green highlight */}
          <span
            aria-hidden="true"
            className={`absolute inset-y-0 left-0 w-[calc(50%-0.375rem)] rounded-full bg-pine-700 shadow-sm transition-transform duration-300 ease-out ${
              tab === 'claimed' ? 'translate-x-[calc(100%+0.75rem)]' : 'translate-x-0'
            }`}
          />
          <div role="tablist" aria-label="Item lists" className="relative grid grid-cols-2 gap-3">
            {TABS.map((t) => (
              <button
                key={t.value}
                role="tab"
                aria-selected={tab === t.value}
                onClick={() => choose(t.value)}
                className={`min-w-[9rem] rounded-full px-7 py-2.5 text-sm font-bold uppercase tracking-wide transition-colors duration-300 sm:min-w-[11rem] sm:px-10 ${
                  tab === t.value ? 'text-white' : 'text-stone-700 hover:text-stone-950'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
        <ItemsSection key={tab} status={tab} />
      </section>
    </>
  )
}
