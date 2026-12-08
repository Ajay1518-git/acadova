import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import LandingPage from './LandingPage'
import LoginPage from './LoginPage'
import SignUpPage from './SignUpPage'
import ForgotPasswordPage from './ForgotPasswordPage'
import ResetPasswordPage from './ResetPasswordPage'
import ArcticBackdrop from './ArcticBackdrop'
import BookAuthContainer from './BookAuthContainer'
import { getAuthStyles } from './authTheme'

// Uses the same localStorage key as the main app, so the theme carries over.
const THEME_KEY = 'acadova-theme'

function getTransitionClass(fromView, toView) {
  if (fromView === 'login' && toView === 'signup') return 'acadova-slide-left'
  if (fromView === 'signup' && toView === 'login') return 'acadova-slide-right'
  if (fromView === 'forgot' && toView === 'login') return 'acadova-slide-back'
  if (toView === 'landing') return 'acadova-slide-back'
  return 'acadova-slide-forward'
}

export default function AuthScreens({
  recovery,
  authError = '',
  onClearAuthError,
  onRecoveryDone,
  onCancelRecovery,
}) {
  const [view, setView] = useState('landing')
  const [transitionClass, setTransitionClass] = useState('acadova-slide-forward')
  const [bookPhase, setBookPhase] = useState('idle') // 'idle' | 'exiting-text' | 'entering' | 'turning' | 'settled'
  const [slotRect, setSlotRect] = useState(null)
  const [flipSourceRect, setFlipSourceRect] = useState(null)
  const [theme, setTheme] = useState(() => localStorage.getItem(THEME_KEY) || 'light')

  const containerRef = useRef(null)
  const landingBookSlotRef = useRef(null)
  const exitTimerRef = useRef(null)

  const dark = theme === 'dark'
  const s = getAuthStyles(dark)

  const toggleTheme = () => {
    const next = dark ? 'light' : 'dark'
    localStorage.setItem(THEME_KEY, next)
    setTheme(next)
  }

  const effectiveView = recovery
    ? 'recovery'
    : authError && view === 'landing'
      ? 'forgot'
      : view

  const measureSlot = useCallback(() => {
    const slotEl = landingBookSlotRef.current
    const rootEl = containerRef.current
    if (!slotEl || !rootEl) return null

    const slotBox = slotEl.getBoundingClientRect()
    const rootBox = rootEl.getBoundingClientRect()
    return {
      left: slotBox.left - rootBox.left,
      top: slotBox.top - rootBox.top,
      width: slotBox.width,
      height: slotBox.height,
      viewportLeft: slotBox.left,
      viewportTop: slotBox.top,
    }
  }, [])

  useLayoutEffect(() => {
    if (effectiveView !== 'landing' || (bookPhase !== 'idle' && bookPhase !== 'exiting-text')) {
      return undefined
    }

    const updateRect = () => {
      const next = measureSlot()
      if (next) setSlotRect(next)
    }

    updateRect()

    const slotEl = landingBookSlotRef.current
    let resizeObserver = null
    if (slotEl && typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(updateRect)
      resizeObserver.observe(slotEl)
    }
    window.addEventListener('resize', updateRect, { passive: true })

    return () => {
      if (resizeObserver) resizeObserver.disconnect()
      window.removeEventListener('resize', updateRect)
    }
  }, [effectiveView, bookPhase, measureSlot])

  useEffect(() => {
    return () => {
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current)
    }
  }, [])

  const handleNavigate = useCallback(
    nextView => {
      if (
        bookPhase === 'exiting-text' ||
        bookPhase === 'entering' ||
        bookPhase === 'turning'
      ) {
        return
      }

      onClearAuthError?.()

      if (nextView === 'landing') {
        if (exitTimerRef.current) clearTimeout(exitTimerRef.current)
        setTransitionClass('acadova-slide-back')
        setFlipSourceRect(null)
        setBookPhase('idle')
        setView('landing')
        return
      }

      if (effectiveView === 'landing') {
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        const currentSlot = measureSlot()

        setTransitionClass('acadova-slide-forward')
        if (reducedMotion || !currentSlot) {
          setFlipSourceRect(null)
          setBookPhase('settled')
          setView(nextView)
          return
        }

        // Stage A: Landing words fade/blur out sequentially while book remains visible
        setBookPhase('exiting-text')

        if (exitTimerRef.current) clearTimeout(exitTimerRef.current)
        exitTimerRef.current = setTimeout(() => {
          const freshSlot = measureSlot() || currentSlot
          setFlipSourceRect({
            left: freshSlot.viewportLeft,
            top: freshSlot.viewportTop,
            width: freshSlot.width,
            height: freshSlot.height,
          })
          // Stage B: Same book moves forward & expands
          setBookPhase('entering')
          setView(nextView)
        }, 260)
        return
      }

      setTransitionClass(getTransitionClass(effectiveView, nextView))
      setBookPhase('settled')
      setView(nextView)
    },
    [bookPhase, effectiveView, measureSlot, onClearAuthError]
  )

  const handleEnterComplete = useCallback(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setFlipSourceRect(null)
    setBookPhase(reducedMotion ? 'settled' : 'turning')
  }, [])

  const handlePageTurnComplete = useCallback(() => {
    setBookPhase('settled')
  }, [])

  const showLanding =
    effectiveView === 'landing' ||
    bookPhase === 'exiting-text' ||
    bookPhase === 'entering'

  const effectiveBookPhase =
    effectiveView === 'recovery' || (effectiveView === 'forgot' && bookPhase === 'idle')
      ? 'settled'
      : bookPhase

  const common = {
    dark,
    onToggleTheme: toggleTheme,
    onNavigate: handleNavigate,
    transitionClass,
    embedded: true,
  }

  return (
    <div ref={containerRef} className={`${s.themeClass} relative min-h-screen ${s.page}`}>
      <ArcticBackdrop
        dark={dark}
        variant={effectiveView === 'landing' || bookPhase === 'exiting-text' ? 'landing' : 'auth'}
      />

      {showLanding && (
        <div className={bookPhase === 'entering' ? 'pointer-events-none fixed inset-0 z-10 opacity-0 transition-opacity duration-200' : 'relative z-10'}>
          <LandingPage
            dark={dark}
            onToggleTheme={toggleTheme}
            onNavigate={handleNavigate}
            withBackdrop={false}
            bookSlotRef={landingBookSlotRef}
            renderBookInline={!slotRect}
            isExiting={bookPhase === 'exiting-text' || bookPhase === 'entering'}
          />
        </div>
      )}

      {/* Single Persistent Book Stage across Landing -> Expansion -> Page-Turn -> Auth */}
      <BookAuthContainer
        dark={dark}
        onToggleTheme={toggleTheme}
        onBackToLanding={() => {
          if (effectiveView === 'recovery') {
            onCancelRecovery?.().then(() => handleNavigate('landing'))
          } else {
            handleNavigate('landing')
          }
        }}
        activeView={effectiveView === 'landing' ? 'login' : effectiveView}
        phase={effectiveBookPhase}
        slotRect={slotRect}
        flipSourceRect={flipSourceRect}
        onEnterComplete={handleEnterComplete}
        onPageTurnComplete={handlePageTurnComplete}
      >
        {effectiveView === 'recovery' ? (
          <ResetPasswordPage
            dark={dark}
            onToggleTheme={toggleTheme}
            transitionClass={transitionClass}
            embedded
            onDone={onRecoveryDone}
            onCancel={async () => {
              await onCancelRecovery?.()
              handleNavigate('login')
            }}
            onRequestNewLink={async () => {
              await onCancelRecovery?.()
              handleNavigate('forgot')
            }}
          />
        ) : effectiveView === 'login' ? (
          <LoginPage {...common} />
        ) : effectiveView === 'signup' ? (
          <SignUpPage {...common} />
        ) : effectiveView === 'forgot' ? (
          <ForgotPasswordPage {...common} initialError={authError} />
        ) : null}
      </BookAuthContainer>
    </div>
  )
}
