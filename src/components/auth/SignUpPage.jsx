import { useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { AuthShell, Field, PasswordField, SubmitButton, Alert } from './AuthLayout'
import { getAuthStyles } from './authTheme'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const validatePassword = password => {
  if (password.length < 8) return 'Use at least 8 characters.'
  if (!/[A-Za-z]/.test(password)) return 'Include at least one letter.'
  if (!/[0-9]/.test(password)) return 'Include at least one number.'
  return ''
}

export default function SignUpPage({ dark, onToggleTheme, onNavigate }) {
  const s = getAuthStyles(dark)
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)
  const [verifyEmail, setVerifyEmail] = useState('')

  const handleSubmit = async event => {
    event.preventDefault()
    setFormError('')

    const nextErrors = {}
    if (!fullName.trim()) nextErrors.fullName = 'Enter your full name.'
    if (!emailPattern.test(email.trim())) nextErrors.email = 'Enter a valid email address.'
    const passwordIssue = validatePassword(password)
    if (passwordIssue) nextErrors.password = passwordIssue
    if (confirm !== password) nextErrors.confirm = 'Passwords do not match.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setLoading(true)
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { full_name: fullName.trim() },
        emailRedirectTo: window.location.origin,
      },
    })
    setLoading(false)

    if (error) {
      setFormError(error.message)
      return
    }

    // Supabase hides whether an email exists; an existing email returns no identities.
    if (data.user && data.user.identities && data.user.identities.length === 0) {
      setFormError('An account with this email already exists. Try logging in.')
      return
    }

    // If email confirmation is off in Supabase, a session exists and the app opens directly.
    if (!data.session) setVerifyEmail(email.trim())
  }

  if (verifyEmail) {
    return (
      <AuthShell
        dark={dark}
        onToggleTheme={onToggleTheme}
        onBackToLanding={() => onNavigate('landing')}
        title="Verify your email"
        subtitle={`We sent a confirmation link to ${verifyEmail}. Open it to activate your account, then login.`}
      >
        <button
          type="button"
          onClick={() => onNavigate('login')}
          className={`w-full rounded-xl px-4 py-3 text-sm font-semibold transition ${s.primary}`}
        >
          Go to Login
        </button>
        <p className={`mt-4 text-center text-xs ${s.muted}`}>
          Not in your inbox? Check spam, or sign up again with the correct email.
        </p>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      dark={dark}
      onToggleTheme={onToggleTheme}
      onBackToLanding={() => onNavigate('landing')}
      title="Create your account"
      subtitle="Your courses and topics will be saved to your account."
      footer={
        <>
          Already have an account?{' '}
          <button type="button" onClick={() => onNavigate('login')} className={`font-semibold ${s.accent}`}>
            Login
          </button>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Alert dark={dark}>{formError}</Alert>
        <Field dark={dark} label="Full name" autoComplete="name" value={fullName}
          onChange={e => setFullName(e.target.value)} placeholder="Your name" error={errors.fullName} />
        <Field dark={dark} label="Email" type="email" autoComplete="email" value={email}
          onChange={e => setEmail(e.target.value)} placeholder="you@example.com" error={errors.email} />
        <PasswordField dark={dark} label="Password" autoComplete="new-password" value={password}
          onChange={e => setPassword(e.target.value)} placeholder="At least 8 characters" error={errors.password} />
        <PasswordField dark={dark} label="Confirm password" autoComplete="new-password" value={confirm}
          onChange={e => setConfirm(e.target.value)} placeholder="Re-enter password" error={errors.confirm} />
        <p className={`text-xs ${s.muted}`}>Password needs 8+ characters with a letter and a number.</p>
        <SubmitButton dark={dark} loading={loading} loadingText="Creating account...">
          Create Account
        </SubmitButton>
      </form>
    </AuthShell>
  )
}
