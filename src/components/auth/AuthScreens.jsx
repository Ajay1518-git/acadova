import { useState } from 'react'
import LandingPage from './LandingPage'
import LoginPage from './LoginPage'
import SignUpPage from './SignUpPage'
import ForgotPasswordPage from './ForgotPasswordPage'
import ResetPasswordPage from './ResetPasswordPage'

// Uses the same localStorage key as the main app, so the theme carries over.
const THEME_KEY = 'acadova-theme'

export default function AuthScreens({ recovery, onRecoveryDone }) {
  const [view, setView] = useState('landing')
  const [theme, setTheme] = useState(() => localStorage.getItem(THEME_KEY) || 'light')
  const dark = theme === 'dark'

  const toggleTheme = () => {
    const next = dark ? 'light' : 'dark'
    localStorage.setItem(THEME_KEY, next)
    setTheme(next)
  }

  const common = { dark, onToggleTheme: toggleTheme, onNavigate: setView }

  if (recovery) {
    return <ResetPasswordPage dark={dark} onToggleTheme={toggleTheme} onDone={onRecoveryDone} />
  }
  if (view === 'login') return <LoginPage {...common} />
  if (view === 'signup') return <SignUpPage {...common} />
  if (view === 'forgot') return <ForgotPasswordPage {...common} />
  return <LandingPage {...common} />
}
