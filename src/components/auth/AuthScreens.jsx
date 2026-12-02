import { useState } from 'react'
import LandingPage from './LandingPage'
import LoginPage from './LoginPage'
import SignUpPage from './SignUpPage'
import ForgotPasswordPage from './ForgotPasswordPage'
import ResetPasswordPage from './ResetPasswordPage'

// Uses the same localStorage key as the main app, so the theme carries over.
const THEME_KEY = 'acadova-theme'

export default function AuthScreens({
  recovery,
  authError = '',
  onClearAuthError,
  onRecoveryDone,
  onCancelRecovery,
}) {
  const [view, setView] = useState('landing')
  const [theme, setTheme] = useState(() => localStorage.getItem(THEME_KEY) || 'light')
  const dark = theme === 'dark'

  const toggleTheme = () => {
    const next = dark ? 'light' : 'dark'
    localStorage.setItem(THEME_KEY, next)
    setTheme(next)
  }

  const handleNavigate = nextView => {
    onClearAuthError?.()
    setView(nextView)
  }

  const common = { dark, onToggleTheme: toggleTheme, onNavigate: handleNavigate }

  if (recovery) {
    return (
      <ResetPasswordPage
        dark={dark}
        onToggleTheme={toggleTheme}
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
    )
  }

  if (authError && view === 'landing') {
    return <ForgotPasswordPage {...common} initialError={authError} />
  }

  if (view === 'login') return <LoginPage {...common} />
  if (view === 'signup') return <SignUpPage {...common} />
  if (view === 'forgot') return <ForgotPasswordPage {...common} initialError={authError} />
  return <LandingPage {...common} />
}
