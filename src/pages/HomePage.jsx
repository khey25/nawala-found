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
// Off on touch screens and when the device asks for reduced motion.
function useParallax(sectionRef, imageRef, textRef) {
  useEffect(() => {
    const section = sectionRef.current
    const image = imageRef.current
    const text = textRef.current
    if (!section || !image || !text) return
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const hasMouse = window.matchMedia('(pointer: fine)').matches
    if (reduceMotion || !hasMouse) return

    let target = { x: 0, y: 0 }
    let current = { x: 0, y: 0 }
    let frame = 0
    let shift = IMAGE_SHIFT

    function tick() {
      // ease towards the cursor so the movement feels smooth, not jumpy
      current.x += (target.x - current.x) * 0.08
      current.y += (target.y - current.y) * 0.08
      image.style.transform = `translate3d(${-current.x * shift}px, ${-current.y * shift}px, 0) scale(1.1)`
      text.style.transform = `translate3d(${current.x * TEXT_SHIFT}px, ${current.y * TEXT_SHIFT}px, 0)`
      const settled = Math.abs(target.x - current.x) < 0.001 && Math.abs(target.y - current.y) < 0.001
      frame = settled ? 0 : requestAnimationFrame(tick)
    }
    const start = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }
    function onMove(e) {
      const r = section.getBoundingClientRect()
      // the photo is 10% bigger, so it has 5% spare on each side: never move further than that
      shift = Math.min(IMAGE_SHIFT, r.width * 0.045, r.height * 0.045)
      // -1 (left/top edge) .. 1 (right/bottom edge)
      target = { x: ((e.clientX - r.left) / r.width - 0.5) * 2, y: ((e.clientY - r.top) / r.height - 0.5) * 2 }
      start()
    }
    function onLeave() {
      target = { x: 0, y: 0 }
      start()
    }

    section.addEventListener('mousemove', onMove)
    section.addEventListener('mouseleave', onLeave)
    return () => {
      section.removeEventListener('mousemove', onMove)
      section.removeEventListener('mouseleave', onLeave)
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
