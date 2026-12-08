import { useState } from 'react'
import { ArrowLeft, Eye, EyeOff, Lock, Moon, Sun } from 'lucide-react'
import { getAuthStyles } from './authTheme'
import BrandMark from '../BrandMark'

export function Wordmark({ dark, className = 'text-2xl' }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <BrandMark
        size={30}
        star={dark ? '#E6F8FF' : '#0B2A3D'}
        ring={dark ? '#4DB6D6' : '#1E7EA0'}
        bg={dark ? '#0B2A3D' : '#E6F8FF'}
      />

      <span className={`font-bold tracking-wider ${className}`}>
        ACA
        <span className={dark ? 'text-[#4DB6D6]' : 'text-[#1E7EA0]'}>DOVA</span>
      </span>
    </span>
  )
}

export function ThemeToggle({ dark, onToggleTheme }) {
  const s = getAuthStyles(dark)
  return (
    <button
      type="button"
      onClick={onToggleTheme}
      aria-label={dark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold backdrop-blur-md transition sm:text-sm ${s.border} ${
        dark
          ? 'bg-[#104E6F]/40 text-[#E6F8FF] hover:bg-[#104E6F]/60'
          : 'bg-white/80 text-[#0B2A3D] hover:bg-white'
      }`}
    >
      {dark ? (
        <>
          <Sun className="h-3.5 w-3.5 text-[#A9E4F7]" strokeWidth={2} />
          <span>Light Mode</span>
        </>
      ) : (
        <>
          <Moon className="h-3.5 w-3.5 text-[#1E7EA0]" strokeWidth={2} />
          <span>Dark Mode</span>
        </>
      )}
    </button>
  )
}

export function Alert({ dark, kind = 'danger', children }) {
  if (!children) return null
  const s = getAuthStyles(dark)
  return (
    <div
      role={kind === 'danger' ? 'alert' : 'status'}
      className={`rounded-xl border px-4 py-3 text-sm ${s[kind]}`}
    >
      {children}
    </div>
  )
}

export function Field({ dark, label, error, icon: Icon, ...inputProps }) {
  const s = getAuthStyles(dark)
  return (
    <label className="block text-left">
      <span className="text-xs font-semibold tracking-wide text-[#0B2A3D] sm:text-sm">{label}</span>
      <div className="relative mt-1">
        {Icon && (
          <Icon
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#104E6F]/70"
            strokeWidth={1.9}
          />
        )}
        <input
          {...inputProps}
          className={`w-full rounded-xl border py-2.5 text-sm outline-none transition focus-visible:ring-2 ${
            Icon ? 'pl-10 pr-4' : 'px-4'
          } ${
            dark
              ? 'border-[#1E7EA0]/30 bg-white/55 text-[#0B2A3D] placeholder:text-[#104E6F]/55 focus:border-[#104E6F] focus-visible:ring-[#1E7EA0]/30'
              : `${s.input} focus-visible:ring-[#1E7EA0]/30`
          } ${error ? 'border-red-500' : ''}`}
        />
      </div>
      {error && <span className="mt-1 block text-xs font-medium text-red-700">{error}</span>}
    </label>
  )
}

export function PasswordField({ dark, label, error, icon: Icon = Lock, ...inputProps }) {
  const [visible, setVisible] = useState(false)
  const s = getAuthStyles(dark)
  return (
    <label className="block text-left">
      <span className="text-xs font-semibold tracking-wide text-[#0B2A3D] sm:text-sm">{label}</span>
      <div className="relative mt-1">
        {Icon && (
          <Icon
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#104E6F]/70"
            strokeWidth={1.9}
          />
        )}
        <input
          {...inputProps}
          type={visible ? 'text' : 'password'}
          className={`w-full rounded-xl border py-2.5 pr-11 text-sm outline-none transition focus-visible:ring-2 ${
            Icon ? 'pl-10' : 'pl-4'
          } ${
            dark
              ? 'border-[#1E7EA0]/30 bg-white/55 text-[#0B2A3D] placeholder:text-[#104E6F]/55 focus:border-[#104E6F] focus-visible:ring-[#1E7EA0]/30'
              : `${s.input} focus-visible:ring-[#1E7EA0]/30`
          } ${error ? 'border-red-500' : ''}`}
        />
        <button
          type="button"
          onClick={() => setVisible(v => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          className="absolute inset-y-0 right-3 flex items-center text-[#104E6F]/80 hover:text-[#0B2A3D]"
        >
          {visible ? (
            <EyeOff className="h-4 w-4" strokeWidth={2} />
          ) : (
            <Eye className="h-4 w-4" strokeWidth={2} />
          )}
        </button>
      </div>
      {error && <span className="mt-1 block text-xs font-medium text-red-700">{error}</span>}
    </label>
  )
}

export function SubmitButton({ loading, children, loadingText }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#0B2A3D] via-[#104E6F] to-[#1E7EA0] px-5 py-3 text-sm font-semibold text-[#E6F8FF] shadow-[0_8px_22px_rgba(11,42,61,0.28)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading ? loadingText : children}
    </button>
  )
}

export function AuthShell({
  dark,
  onToggleTheme,
  onBackToLanding,
  title,
  subtitle,
  children,
  footer,
  activeMode,
  onSwitchMode,
  transitionClass = 'acadova-slide-forward',
  embedded = false,
}) {
  const s = getAuthStyles(dark)
  const showSwitcher = (activeMode === 'login' || activeMode === 'signup') && onSwitchMode

  const innerContent = (
    <div className={`${transitionClass} text-[#0B2A3D]`}>
      {showSwitcher && (
        <div
          role="tablist"
          aria-label="Authentication mode"
          className="mx-auto mb-5 grid max-w-[260px] grid-cols-2 rounded-full border border-[#1E7EA0]/25 bg-white/55 p-1 shadow-inner"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeMode === 'login'}
            onClick={() => activeMode !== 'login' && onSwitchMode('login')}
            className={`rounded-full py-1.5 text-xs font-semibold transition sm:text-sm ${
              activeMode === 'login'
                ? 'bg-[#0B2A3D] text-[#E6F8FF] shadow-sm'
                : 'text-[#104E6F] hover:text-[#0B2A3D]'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeMode === 'signup'}
            onClick={() => activeMode !== 'signup' && onSwitchMode('signup')}
            className={`rounded-full py-1.5 text-xs font-semibold transition sm:text-sm ${
              activeMode === 'signup'
                ? 'bg-[#0B2A3D] text-[#E6F8FF] shadow-sm'
                : 'text-[#104E6F] hover:text-[#0B2A3D]'
            }`}
          >
            Sign Up
          </button>
        </div>
      )}

      <div className="text-center">
        <h1 className="text-2xl font-bold tracking-tight text-[#0B2A3D] sm:text-[1.7rem]">{title}</h1>
        {subtitle && (
          <p className="mt-1 text-xs font-medium text-[#104E6F]/85 sm:text-sm">{subtitle}</p>
        )}
      </div>

      <div className="mt-5">{children}</div>
      {footer && (
        <p className="mt-4 text-center text-xs font-medium text-[#104E6F] sm:text-sm">{footer}</p>
      )}
    </div>
  )

  if (embedded) {
    return innerContent
  }

  return (
    <div className={`${s.themeClass} relative min-h-screen overflow-x-hidden text-[var(--arctic-fg)]`}>
      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-5 md:px-8">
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
              className={`hidden items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium backdrop-blur-md transition sm:inline-flex ${s.border}`}
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
              <span>Home</span>
            </button>
          )}
          <ThemeToggle dark={dark} onToggleTheme={onToggleTheme} />
        </div>
      </header>

      <main className="relative z-10 mx-auto flex max-w-md flex-col px-5 pb-14 pt-4 md:pt-10">
        <div className="rounded-3xl border border-[#A9E4F7]/60 bg-gradient-to-b from-[#E6F8FF] to-[#BCEBFC] p-6 shadow-xl md:p-8">
          {innerContent}
        </div>
      </main>
    </div>
  )
}
