import { useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { AuthShell, Field, SubmitButton, Alert } from './AuthLayout'
import { getAuthStyles } from './authTheme'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function ForgotPasswordPage({ dark, onToggleTheme, onNavigate }) {
  const s = getAuthStyles(dark)
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async event => {
    event.preventDefault()
    setError('')

    if (!emailPattern.test(email.trim())) {
      setError('Enter a valid email address.')
      return
    }

    setLoading(true)
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(
      email.trim(),
      { redirectTo: window.location.origin }
    )
    setLoading(false)

    if (resetError) {
      setError(resetError.message)
      return
    }
    setSent(true)
  }

  return (
    <AuthShell
      dark={dark}
      onToggleTheme={onToggleTheme}
      onBackToLanding={() => onNavigate('landing')}
      title="Reset your password"
      subtitle="Enter your account email and we will send you a reset link."
      footer={
        <button type="button" onClick={() => onNavigate('login')} className={`font-semibold ${s.accent}`}>
          Back to Login
        </button>
      }
    >
      {sent ? (
        <Alert dark={dark} kind="success">
          If an account exists for {email.trim()}, a reset link is on its way. Open it from the same browser to set a new password.
        </Alert>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <Alert dark={dark}>{error}</Alert>
          <Field dark={dark} label="Email" type="email" autoComplete="email" value={email}
            onChange={e => setEmail(e.target.value)} placeholder="you@example.com" />
          <SubmitButton dark={dark} loading={loading} loadingText="Sending...">
            Send reset link
          </SubmitButton>
        </form>
      )}
    </AuthShell>
  )
}
