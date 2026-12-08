import { ArrowRight, CalendarDays, FolderOpen, GraduationCap, NotebookPen, Sparkles } from 'lucide-react'
import { getAuthStyles } from './authTheme'
import { Wordmark, ThemeToggle } from './AuthLayout'
import ArcticBackdrop from './ArcticBackdrop'
import GlowingBookVisual from './GlowingBookVisual'

const FEATURE_TILES = [
  { label: 'Timetable', Icon: CalendarDays },
  { label: 'Lecture Notes', Icon: NotebookPen },
  { label: 'Study Focus', Icon: GraduationCap },
  { label: 'Materials', Icon: FolderOpen },
]

const HEADLINE_WORDS = ['Your', 'Semester.', 'Your', 'Success.']
const ACCENT_WORDS = ['One', 'Space.']
const DESCRIPTION_WORDS =
  'ACADOVA is a complete academic management platform that brings your timetable, lecture notes, study focus sessions, and course materials together in one calm, connected workspace.'.split(
    ' '
  )

function WordExit({ word, index, stepMs, startDelayMs = 0, isExiting, className = '' }) {
  return (
    <span
      className={`inline-block transition-[opacity,transform,filter] duration-250 will-change-[opacity,transform] ${className}`}
      style={{
        transitionDelay: isExiting ? `${startDelayMs + index * stepMs}ms` : '0ms',
        opacity: isExiting ? 0 : 1,
        filter: isExiting ? 'blur(5px)' : 'blur(0px)',
        transform: isExiting
          ? 'translate3d(0, -10px, 0) scale(0.95)'
          : 'translate3d(0, 0, 0) scale(1)',
      }}
    >
      {word}
      {'\u00A0'}
    </span>
  )
}

export default function LandingPage({
  dark,
  onToggleTheme,
  onNavigate,
  withBackdrop = true,
  bookSlotRef,
  renderBookInline = true,
  isExiting = false,
}) {
  const s = getAuthStyles(dark)

  const secondaryButton = dark
    ? 'border-[#A9E4F7]/30 bg-[#104E6F]/40 text-[#E6F8FF] hover:bg-[#104E6F]/65 backdrop-blur-md'
    : 'border-[#1E7EA0]/30 bg-white/80 text-[#0B2A3D] hover:bg-white backdrop-blur-md'

  return (
    <div
      className={`${s.themeClass} acadova-auth-enter relative min-h-screen overflow-x-hidden ${
        withBackdrop ? s.page : 'bg-transparent text-[var(--arctic-fg)]'
      }`}
    >
      {withBackdrop && <ArcticBackdrop dark={dark} variant="landing" />}

      <div className="relative z-10 flex min-h-screen flex-col">
        {/* TOP NAVIGATION (Panel 1) */}
        <header
          className={`mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-5 py-5 transition-[opacity,transform,filter] duration-250 md:px-10 ${
            isExiting ? 'pointer-events-none opacity-0 blur-[4px] -translate-y-2' : 'opacity-100'
          }`}
        >
          <div className="acadova-fade-up">
            <Wordmark dark={dark} />
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle dark={dark} onToggleTheme={onToggleTheme} />
            <button
              type="button"
              disabled={isExiting}
              onClick={() => onNavigate('login')}
              className={`hidden rounded-full border px-4 py-2 text-sm font-medium transition sm:inline-flex ${secondaryButton}`}
            >
              Login
            </button>
            <button
              type="button"
              disabled={isExiting}
              onClick={() => onNavigate('signup')}
              className={`rounded-full px-5 py-2 text-sm transition ${s.primary}`}
            >
              Get Started
            </button>
          </div>
        </header>

        {/* PANEL 1 HERO COMPOSITION: Left copy/CTAs/tiles, Right large glowing 3D book */}
        <main className="mx-auto flex w-full max-w-7xl flex-1 items-center px-5 pb-10 pt-2 md:px-10">
          <section className="grid w-full items-center gap-8 py-4 md:grid-cols-[0.95fr_1.15fr] md:gap-10">
            <div className={`acadova-fade-up ${isExiting ? 'pointer-events-none' : ''}`}>
              <span
                className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold tracking-wider transition-[opacity,transform,filter] duration-200 ${s.pill} ${
                  isExiting ? 'opacity-0 blur-[4px] -translate-y-2' : 'opacity-100 translate-y-0'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" strokeWidth={2} />
                YOUR PERSONAL STUDY SPACE
              </span>

              <h1 className="mt-6 text-4xl font-bold leading-[1.12] tracking-tight sm:text-5xl lg:text-[3.35rem]">
                {HEADLINE_WORDS.map((word, idx) => (
                  <WordExit
                    key={`h-${idx}`}
                    word={word}
                    index={idx}
                    stepMs={32}
                    isExiting={isExiting}
                  />
                ))}
                {ACCENT_WORDS.map((word, idx) => (
                  <WordExit
                    key={`a-${idx}`}
                    word={word}
                    index={HEADLINE_WORDS.length + idx}
                    stepMs={32}
                    isExiting={isExiting}
                    className={s.accent}
                  />
                ))}
              </h1>

              <p className={`mt-5 max-w-xl text-base leading-7 ${s.muted}`}>
                {DESCRIPTION_WORDS.map((word, idx) => (
                  <WordExit
                    key={`d-${idx}`}
                    word={word}
                    index={idx}
                    stepMs={10}
                    startDelayMs={70}
                    isExiting={isExiting}
                  />
                ))}
              </p>

              <div
                className="mt-7 flex flex-wrap items-center gap-3.5 transition-[opacity,transform,filter] duration-250"
                style={{
                  transitionDelay: isExiting ? '140ms' : '0ms',
                  opacity: isExiting ? 0 : 1,
                  filter: isExiting ? 'blur(5px)' : 'blur(0px)',
                  transform: isExiting ? 'translate3d(0, 10px, 0)' : 'translate3d(0, 0, 0)',
                }}
              >
                <button
                  type="button"
                  disabled={isExiting}
                  onClick={() => onNavigate('signup')}
                  className={`inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm transition ${s.primary}`}
                >
                  <span>Get Started</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
                </button>

                <button
                  type="button"
                  disabled={isExiting}
                  onClick={() => onNavigate('login')}
                  className={`rounded-full border px-7 py-3.5 text-sm font-semibold transition ${secondaryButton}`}
                >
                  Login
                </button>
              </div>

              {/* 4 COMPACT FEATURE PREVIEW TILES */}
              <div
                aria-label="Core features"
                className="mt-8 grid max-w-lg grid-cols-2 gap-3 sm:grid-cols-4"
              >
                {FEATURE_TILES.map(({ label, Icon }, idx) => (
                  <div
                    key={label}
                    style={{
                      transitionDelay: isExiting ? `${160 + idx * 35}ms` : '0ms',
                      opacity: isExiting ? 0 : 1,
                      filter: isExiting ? 'blur(4px)' : 'blur(0px)',
                      transform: isExiting
                        ? 'translate3d(0, 10px, 0) scale(0.95)'
                        : 'translate3d(0, 0, 0) scale(1)',
                    }}
                    className={`flex flex-col items-center justify-center gap-2 rounded-2xl border px-3 py-3.5 text-center transition-[opacity,transform,filter] duration-250 hover:-translate-y-0.5 ${s.card}`}
                  >
                    <Icon className={`h-5 w-5 ${s.accent}`} strokeWidth={1.9} />
                    <span className="text-xs font-semibold leading-tight">{label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* RIGHT-SIDE BOOK SLOT (Single Persistent Book Anchor) */}
            <div
              ref={bookSlotRef}
              className="relative flex h-[340px] w-full max-w-[640px] items-center justify-center justify-self-center sm:h-[420px] lg:h-[470px]"
            >
              {renderBookInline && <GlowingBookVisual dark={dark} />}
            </div>
          </section>
        </main>

        {/* FOOTER */}
        <footer
          className={`border-t py-4 text-center text-xs backdrop-blur-md transition-opacity duration-200 ${s.border} ${s.muted} ${
            isExiting ? 'opacity-0' : 'opacity-100'
          }`}
        >
          ACADOVA · Your Learning. Your Rhythm. Your Growth.
        </footer>
      </div>
    </div>
  )
}
