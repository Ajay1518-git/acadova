import {
  BookOpen,
  CalendarDays,
  GraduationCap,
  NotebookPen,
  Pencil,
  Sparkles,
  WifiOff,
} from 'lucide-react'
import BrandMark from './BrandMark'

const FLOATING_SYMBOLS = [
  { Icon: BookOpen, className: 'left-[8%] top-[14%] acadova-float-slow', size: 28 },
  { Icon: CalendarDays, className: 'right-[10%] top-[18%] acadova-float-alt', size: 26 },
  { Icon: NotebookPen, className: 'left-[12%] bottom-[20%] acadova-float-alt', size: 26 },
  { Icon: GraduationCap, className: 'right-[12%] bottom-[18%] acadova-float-slow', size: 30 },
  { Icon: Pencil, className: 'left-[22%] top-[36%] hidden sm:block acadova-float-slow', size: 22 },
  { Icon: Sparkles, className: 'right-[22%] top-[38%] hidden sm:block acadova-float-alt', size: 22 },
]

export default function CloudStatusScreen({ status, dark, onRetry, onLogout }) {
  const themeClass = dark ? 'acadova-theme-dark' : 'acadova-theme-light'

  return (
    <div
      className={`${themeClass} acadova-notebook-grid relative flex min-h-screen items-center justify-center overflow-hidden bg-[var(--acadova-bg)] p-6 text-[var(--acadova-fg)] transition-colors duration-300`}
    >
      {/* Soft ambient radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div
          className="h-80 w-80 rounded-full blur-3xl md:h-96 md:w-96"
          style={{ background: 'var(--acadova-glow)' }}
        />
      </div>

      {/* Subtle floating academic background elements */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {FLOATING_SYMBOLS.map(({ Icon, className, size }, index) => (
          <div
            key={index}
            className={`absolute text-[var(--acadova-fg)] opacity-[0.07] ${className}`}
          >
            <Icon size={size} strokeWidth={1.6} />
          </div>
        ))}
      </div>

      {status === 'error' ? (
        <div className="acadova-fade-up relative z-10 w-full max-w-sm rounded-2xl border border-[var(--acadova-border)] bg-[var(--acadova-card)] p-6 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--acadova-border)] bg-[var(--acadova-surface)] text-[var(--acadova-accent)]">
            <WifiOff className="h-5 w-5" strokeWidth={1.9} />
          </div>
          <h1 className="text-lg font-bold">Could not load your data</h1>
          <p className="mt-2 text-sm leading-6 text-[var(--acadova-muted)]">
            Check your internet connection and try again. Your data is safe.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <button
              type="button"
              onClick={onRetry}
              className="rounded-xl bg-[var(--acadova-fg)] px-5 py-2.5 text-sm font-semibold text-[var(--acadova-bg)] transition hover:opacity-90"
            >
              Try again
            </button>
            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className="rounded-xl border border-[var(--acadova-border)] px-5 py-2.5 text-sm font-medium transition hover:bg-[var(--acadova-surface)]"
              >
                Logout
              </button>
            )}
          </div>
        </div>
      ) : (
        <div
          role="status"
          aria-live="polite"
          className="acadova-fade-up relative z-10 flex w-full max-w-sm flex-col items-center text-center"
        >
          <div className="flex h-20 w-20 items-center justify-center rounded-3xl border border-[var(--acadova-border)] bg-[var(--acadova-card)] shadow-sm">
            <BrandMark
              size={48}
              star="var(--acadova-fg)"
              ring="var(--acadova-accent)"
              bg="var(--acadova-card)"
            />
          </div>

          <h1 className="mt-6 text-3xl font-bold tracking-[0.18em]">
            ACA<span className="text-[var(--acadova-accent)]">DOVA</span>
          </h1>

          <p className="mt-2 text-[11px] font-semibold tracking-[0.26em] text-[var(--acadova-muted)]">
            YOUR PERSONAL STUDY SPACE
          </p>

          <div className="mt-8 w-48 overflow-hidden rounded-full bg-[var(--acadova-border)] p-[1px]">
            <div className="h-1.5 w-full overflow-hidden rounded-full">
              <div className="acadova-progress-bar h-full w-2/5 rounded-full bg-[var(--acadova-accent)]" />
            </div>
          </div>

          <p className="mt-4 text-sm font-medium text-[var(--acadova-muted)]">
            Preparing your study space...
          </p>
        </div>
      )}
    </div>
  )
}
