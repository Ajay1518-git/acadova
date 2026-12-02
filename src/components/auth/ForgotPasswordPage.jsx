import { useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { getAuthRedirectUrl } from '../../lib/authRedirect'
import { AuthShell, Field, SubmitButton, Alert } from './AuthLayout'
import { getAuthStyles } from './authTheme'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const friendlyResetError = message => {
  const text = (message || '').toLowerCase()
  if (text.includes('rate limit') || text.includes('security purposes')) {
    return 'Too many reset requests. Please wait a moment and try again.'
  }
  return message || 'Unable to send reset link. Please try again.'
}

export default function ForgotPasswordPage({
  dark,
  onToggleTheme,
  onNavigate,
  initialError = '',
}) {
  const s = getAuthStyles(dark)
  const [email, setEmail] = useState('')
  const [error, setError] = useState(initialError)
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async event => {
    event.preventDefault()
    setError('')

    const trimmed = email.trim()
    if (!emailPattern.test(trimmed)) {
      setError('Enter a valid email address.')
      return
    }

    setLoading(true)
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        trimmed,
        { redirectTo: getAuthRedirectUrl('recovery') }
      )

      if (resetError) {
        setError(friendlyResetError(resetError.message))
        return
      }
      setSent(true)
    } catch (err) {
      setError(friendlyResetError(err?.message))
    } finally {
      setLoading(false)
    }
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
        <div className="space-y-4">
          <Alert dark={dark} kind="success">
            If an account exists for {email.trim()}, a reset link is on its way. Open the link to set a new password.
          </Alert>
          <button
            type="button"
            onClick={() => {
              setSent(false)
              setError('')
            }}
            className={`w-full rounded-xl border px-4 py-2.5 text-sm font-medium transition ${s.border} ${s.card}`}
          >
            Send to a different email
          </button>
        </div>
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
