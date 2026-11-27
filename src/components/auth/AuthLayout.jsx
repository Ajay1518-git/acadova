import { useState } from 'react'
import { getAuthStyles } from './authTheme'
import BrandMark from '../BrandMark'

export function Wordmark({ dark, className = 'text-2xl' }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <BrandMark
        size={30}
        star={dark ? '#E7F0EC' : '#263746'}
        ring={dark ? '#91D9BA' : '#55758C'}
        bg={dark ? '#151B1A' : '#EAF1F7'}
      />

      <span className={`font-bold tracking-wider ${className}`}>
        ACA
        <span className={dark ? 'text-[#91D9BA]' : 'text-[#55758C]'}>DOVA</span>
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
      className={`rounded-xl border px-4 py-2 text-sm transition ${s.border} ${s.card}`}
    >
      {dark ? '☀ Light Mode' : '☾ Dark Mode'}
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

export function Field({ dark, label, error, ...inputProps }) {
  const s = getAuthStyles(dark)
  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      <input
        {...inputProps}
        className={`mt-1.5 w-full rounded-xl border px-4 py-3 text-sm outline-none transition ${s.input} ${
          error ? (dark ? 'border-red-400/60' : 'border-red-400') : ''
        }`}
      />
      {error && (
        <span className={`mt-1 block text-xs ${dark ? 'text-red-300' : 'text-red-600'}`}>
          {error}
        </span>
      )}
    </label>
  )
}

export function PasswordField({ dark, label, error, ...inputProps }) {
  const [visible, setVisible] = useState(false)
  const s = getAuthStyles(dark)
  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      <div className="relative mt-1.5">
        <input
          {...inputProps}
          type={visible ? 'text' : 'password'}
          className={`w-full rounded-xl border py-3 pl-4 pr-16 text-sm outline-none transition ${s.input} ${
            error ? (dark ? 'border-red-400/60' : 'border-red-400') : ''
          }`}
        />
        <button
          type="button"
          onClick={() => setVisible(v => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          className={`absolute inset-y-0 right-3 text-xs font-semibold ${s.accent}`}
        >
          {visible ? 'Hide' : 'Show'}
        </button>
      </div>
      {error && (
        <span className={`mt-1 block text-xs ${dark ? 'text-red-300' : 'text-red-600'}`}>
          {error}
        </span>
      )}
    </label>
  )
}

export function SubmitButton({ dark, loading, children, loadingText }) {
  const s = getAuthStyles(dark)
  return (
    <button
      type="submit"
      disabled={loading}
      className={`w-full rounded-xl px-4 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${s.primary}`}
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
}) {
  const s = getAuthStyles(dark)
  return (
    <div className={`min-h-screen ${s.page}`}>
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 md:px-8">
        <button type="button" onClick={onBackToLanding} aria-label="Back to home">
          <Wordmark dark={dark} />
        </button>
        <ThemeToggle dark={dark} onToggleTheme={onToggleTheme} />
      </header>

      <main className="mx-auto flex max-w-md flex-col px-5 pb-16 pt-6 md:pt-14">
        <div className={`rounded-2xl border p-6 md:p-8 ${s.card}`}>
          <h1 className="text-2xl font-bold">{title}</h1>
          {subtitle && (
            <p className={`mt-2 text-sm leading-6 ${s.muted}`}>{subtitle}</p>
          )}
          <div className="mt-6">{children}</div>
        </div>
        {footer && (
          <p className={`mt-5 text-center text-sm ${s.muted}`}>{footer}</p>
        )}
      </main>
    </div>
  )
}
