import { useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { AuthShell, Field, PasswordField, SubmitButton, Alert } from './AuthLayout'
import { getAuthStyles } from './authTheme'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const friendlyError = message => {
  const text = (message || '').toLowerCase()
  if (text.includes('invalid login credentials')) return 'Incorrect email or password.'
  if (text.includes('email not confirmed')) return 'Please verify your email first. Check your inbox for the confirmation link.'
  if (text.includes('rate limit')) return 'Too many attempts. Please wait a few minutes and try again.'
  return message || 'Something went wrong. Please try again.'
}

export default function LoginPage({ dark, onToggleTheme, onNavigate }) {
  const s = getAuthStyles(dark)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async event => {
    event.preventDefault()
    setFormError('')

    const nextErrors = {}
    if (!emailPattern.test(email.trim())) nextErrors.email = 'Enter a valid email address.'
    if (!password) nextErrors.password = 'Enter your password.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })
    setLoading(false)

    // On success the auth listener switches the app to the Dashboard.
    if (error) setFormError(friendlyError(error.message))
  }

  return (
    <AuthShell
      dark={dark}
      onToggleTheme={onToggleTheme}
      onBackToLanding={() => onNavigate('landing')}
      title="Welcome back"
      subtitle="Login to continue with your courses and topics."
      footer={
        <>
          New to ACADOVA?{' '}
          <button type="button" onClick={() => onNavigate('signup')} className={`font-semibold ${s.accent}`}>
            Create an account
          </button>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Alert dark={dark}>{formError}</Alert>
        <Field
          dark={dark}
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="you@example.com"
          error={errors.email}
        />
        <PasswordField
          dark={dark}
          label="Password"
          autoComplete="current-password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder="Your password"
          error={errors.password}
        />
        <div className="text-right">
          <button type="button" onClick={() => onNavigate('forgot')} className={`text-sm font-medium ${s.accent}`}>
            Forgot password?
          </button>
        </div>
        <SubmitButton dark={dark} loading={loading} loadingText="Logging in...">
          Login
        </SubmitButton>
      </form>
    </AuthShell>
  )
}
