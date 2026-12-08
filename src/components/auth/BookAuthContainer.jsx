import { useEffect, useLayoutEffect, useRef } from 'react'
import { ArrowLeft } from 'lucide-react'
import BrandMark from '../BrandMark'
import { ARCTIC_ICE, getAuthStyles } from './authTheme'
import { ThemeToggle, Wordmark } from './AuthLayout'
import GlowingBookVisual from './GlowingBookVisual'

export default function BookAuthContainer({
  dark,
  onToggleTheme,
  onBackToLanding,
  phase = 'settled', // 'idle' | 'exiting-text' | 'entering' | 'turning' | 'settled'
  slotRect = null,
  flipSourceRect = null,
  onEnterComplete,
  onPageTurnComplete,
  children,
}) {
  const s = getAuthStyles(dark)
  const bookFrameRef = useRef(null)
  const completedRef = useRef(false)
  const turnCompletedRef = useRef(false)

  const isLanding = phase === 'idle' || phase === 'exiting-text'
  const isEntering = phase === 'entering'
  const isTurning = phase === 'turning'
  const isSettled = phase === 'settled'

  useLayoutEffect(() => {
    const el = bookFrameRef.current
    if (!el || !isEntering || !flipSourceRect) return undefined

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion) {
      completedRef.current = true
      onEnterComplete?.()
      return undefined
    }

    completedRef.current = false
    const targetRect = el.getBoundingClientRect()
    if (!targetRect.width || !targetRect.height) {
      onEnterComplete?.()
      return undefined
    }

    const dx = flipSourceRect.left + flipSourceRect.width / 2 - (targetRect.left + targetRect.width / 2)
    const dy = flipSourceRect.top + flipSourceRect.height / 2 - (targetRect.top + targetRect.height / 2)
    const sx = Math.max(0.22, flipSourceRect.width / targetRect.width)
    const sy = Math.max(0.22, flipSourceRect.height / targetRect.height)

    el.style.transition = 'none'
    el.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy}) rotateX(18deg)`
    el.getBoundingClientRect()

    const rafId = requestAnimationFrame(() => {
      if (!bookFrameRef.current) return
      bookFrameRef.current.style.transition =
        'transform 660ms cubic-bezier(0.22, 1, 0.36, 1)'
      bookFrameRef.current.style.transform = 'translate3d(0px, 0px, 0) scale(1, 1) rotateX(0deg)'
    })

    return () => cancelAnimationFrame(rafId)
  }, [isEntering, flipSourceRect, onEnterComplete])

  useEffect(() => {
    if (!isEntering) return undefined
    const fallbackTimer = setTimeout(() => {
      if (!completedRef.current) {
        completedRef.current = true
        onEnterComplete?.()
      }
    }, 740)
    return () => clearTimeout(fallbackTimer)
  }, [isEntering, onEnterComplete])

  useEffect(() => {
    if (!isTurning) {
      turnCompletedRef.current = false
      return undefined
    }
    const turnTimer = setTimeout(() => {
      if (!turnCompletedRef.current) {
        turnCompletedRef.current = true
        onPageTurnComplete?.()
      }
    }, 680)
    return () => clearTimeout(turnTimer)
  }, [isTurning, onPageTurnComplete])

  const handleTransitionEnd = event => {
    if (
      isEntering &&
      event.target === bookFrameRef.current &&
      event.propertyName === 'transform' &&
      !completedRef.current
    ) {
      completedRef.current = true
      onEnterComplete?.()
    }
  }

  const handlePageTurnAnimationEnd = () => {
    if (isTurning && !turnCompletedRef.current) {
      turnCompletedRef.current = true
      onPageTurnComplete?.()
    }
  }

  // On Landing ('idle' or 'exiting-text'), render the exact same book element over the Landing slot
  if (isLanding) {
    if (!slotRect) return null
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute z-20 flex items-center justify-center"
        style={{
          left: `${slotRect.left}px`,
          top: `${slotRect.top}px`,
          width: `${slotRect.width}px`,
          height: `${slotRect.height}px`,
        }}
      >
        <GlowingBookVisual dark={dark} />
      </div>
    )
  }

  // Luminous open-book spread matching Panels 4 & 5
  const pageSurface = dark
    ? 'from-[#BCEBFC] via-[#E6F8FF] to-[#A9E4F7] text-[#0B2A3D]'
    : 'from-[#FFFFFF] via-[#F2FBFF] to-[#D9F3FD] text-[#0B2A3D]'

  const outerCover = dark
    ? 'bg-[#072336]/95 border-[#A9E4F7]/70 shadow-[0_0_55px_rgba(77,182,214,0.45),0_30px_80px_rgba(2,10,18,0.85)]'
    : 'bg-[#0B2A3D]/95 border-[#1E7EA0]/60 shadow-[0_0_45px_rgba(77,182,214,0.35),0_28px_70px_rgba(11,42,61,0.3)]'

  return (
    <div
      className={`${s.themeClass} fixed inset-0 z-20 flex flex-col overflow-x-hidden overflow-y-auto text-[var(--arctic-fg)]`}
      style={{ perspective: '1800px' }}
    >
      {/* TOP BAR */}
      <header
        className={`relative z-30 mx-auto flex w-[94vw] max-w-[1100px] items-center justify-between gap-3 py-3 transition-opacity duration-300 ${
          isEntering ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        <button
          type="button"
          onClick={onBackToLanding}
          aria-label="Back to home"
          className="inline-flex items-center gap-2 transition hover:opacity-90"
        >
          <Wordmark dark={dark} />
        </button>

        <div className="flex items-center gap-2">
          {onBackToLanding && (
            <button
              type="button"
              onClick={onBackToLanding}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium backdrop-blur-md transition ${s.border} ${
                dark
                  ? 'bg-[#104E6F]/45 text-[#A9E4F7] hover:bg-[#104E6F]/65'
                  : 'bg-white/85 text-[#104E6F] hover:bg-white'
              }`}
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
              <span>Back to Landing</span>
            </button>
          )}
          <ThemeToggle dark={dark} onToggleTheme={onToggleTheme} />
        </div>
      </header>

      {/* EXPANDED OPEN BOOK (PANELS 3, 4 & 5) */}
      <main className="relative z-10 mx-auto flex w-[94vw] max-w-[960px] flex-1 items-center justify-center pb-6 pt-1">
        <div
          ref={bookFrameRef}
          onTransitionEnd={handleTransitionEnd}
          className="relative flex w-full flex-col will-change-transform"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Intense Arctic Ice aura behind book */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-8 -z-10 rounded-[44px] blur-3xl"
            style={{
              background:
                'radial-gradient(circle, rgba(77,182,214,0.42) 0%, rgba(169,228,247,0.2) 55%, transparent 80%)',
            }}
          />

          {/* SVG Landing Book cross-dissolve during State 2 -> State 3 */}
          {isEntering && (
            <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center opacity-45 transition-opacity duration-500">
              <GlowingBookVisual dark={dark} />
            </div>
          )}

          {/* Outer Book Cover & Multi-Layer Page Thickness */}
          <div className={`relative rounded-[26px] border-2 p-2 sm:p-3 ${outerCover}`}>
            {/* Left & Right Stacked Page Edges */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-4 left-1 w-2 rounded-l-xl border-l border-[#E6F8FF]/70 bg-[#7FD2EE]/80"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-4 right-1 w-2 rounded-r-xl border-r border-[#E6F8FF]/70 bg-[#7FD2EE]/80"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-4 bottom-1 h-2 rounded-b-xl border-b border-[#E6F8FF]/60 bg-[#7FD2EE]/75"
            />

            {/* Bottom Center Cyan Bookmark Ribbon (Panels 4 & 5) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-5 left-1/2 z-30 h-9 w-6 -translate-x-1/2 rounded-b-sm"
              style={{
                background: `linear-gradient(180deg, ${ARCTIC_ICE.cyan}, ${ARCTIC_ICE.deep})`,
                clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 72%, 0 100%)',
                boxShadow: '0 6px 14px rgba(11, 42, 61, 0.45)',
              }}
            />

            {/* Illuminated Open Book Spread */}
            <div
              className={`relative min-h-[min(80vh,660px)] overflow-visible rounded-[18px] border border-[#FFFFFF]/80 bg-gradient-to-b px-5 py-7 shadow-[inset_0_0_40px_rgba(255,255,255,0.75)] sm:px-10 sm:py-9 ${pageSurface}`}
              style={{ transformStyle: 'preserve-3d' }}
            >
              {/* Subtle vertical spine crease down the middle of the book (Panels 4 & 5) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-12 -translate-x-1/2 md:block"
                style={{
                  background:
                    'linear-gradient(90deg, transparent, rgba(16,78,111,0.11) 46%, rgba(11,42,61,0.22) 50%, rgba(16,78,111,0.11) 54%, transparent)',
                }}
              />

              {/* Subtle animated cyan light across the pages */}
              <div
                aria-hidden="true"
                className="acadova-page-sheen pointer-events-none absolute inset-0 overflow-hidden rounded-[18px]"
              >
                <div
                  className="h-full w-full"
                  style={{
                    background:
                      'radial-gradient(ellipse at center, rgba(255,255,255,0.45) 0%, rgba(77,182,214,0.14) 48%, transparent 74%)',
                  }}
                />
              </div>

              {/* Semicircular Spine Cradle Highlight at Bottom Center */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-2.5 left-1/2 h-5 w-16 -translate-x-1/2 rounded-t-full border-t-2 border-[#E6F8FF] bg-[#0B2A3D]/85 shadow-[0_0_16px_rgba(77,182,214,0.8)]"
              />

              {/* Centered Book Content (BrandMark + ACADOVA + Switcher + Form, Panels 4 & 5) */}
              <div
                className={`relative z-10 mx-auto flex min-h-[min(70vh,580px)] w-full max-w-[430px] flex-col justify-center transition-opacity duration-200 ${
                  isSettled ? 'opacity-100' : 'pointer-events-none opacity-0'
                }`}
              >
                {/* Book Page ACADOVA Crest */}
                <div className="mb-4 flex items-center justify-center gap-2.5">
                  <BrandMark
                    size={28}
                    star="#0B2A3D"
                    ring="#1E7EA0"
                    bg="#E6F8FF"
                  />
                  <span className="text-xl font-bold tracking-wider text-[#0B2A3D]">
                    ACA<span className="text-[#1E7EA0]">DOVA</span>
                  </span>
                </div>

                {children}
              </div>

              {/* Physical 3D Turning Page (Stage C: rotates 0deg -> -180deg around central spine) */}
              {isTurning && (
                <div
                  aria-hidden="true"
                  onAnimationEnd={handlePageTurnAnimationEnd}
                  className="acadova-page-turn pointer-events-none absolute inset-y-0 right-0 left-0 z-30 md:left-1/2"
                >
                  <div
                    className="absolute inset-0 rounded-r-[16px] border-l border-[#1E7EA0]/35 bg-gradient-to-br from-[#FFFFFF] via-[#E6F8FF] to-[#A9E4F7]"
                    style={{
                      backfaceVisibility: 'hidden',
                      boxShadow:
                        '-18px 0 42px rgba(11, 42, 61, 0.28), inset 10px 0 24px rgba(77, 182, 214, 0.25)',
                    }}
                  />
                  <div
                    className="absolute inset-0 rounded-l-[16px] border-r border-[#1E7EA0]/35 bg-gradient-to-bl from-[#FFFFFF] via-[#E6F8FF] to-[#B5E7FA]"
                    style={{
                      backfaceVisibility: 'hidden',
                      transform: 'rotateY(180deg)',
                      boxShadow: '18px 0 42px rgba(11, 42, 61, 0.24)',
                    }}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
