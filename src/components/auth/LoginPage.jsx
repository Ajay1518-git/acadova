import { useState } from 'react'
import { ArrowRight, Lock, Mail } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'
import { AuthShell, Field, PasswordField, SubmitButton, Alert } from './AuthLayout'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const friendlyError = message => {
  const text = (message || '').toLowerCase()
  if (text.includes('invalid login credentials')) return 'Incorrect email or password.'
  if (text.includes('email not confirmed')) return 'Please verify your email first. Check your inbox for the confirmation link.'
  if (text.includes('rate limit')) return 'Too many attempts. Please wait a few minutes and try again.'
  return message || 'Something went wrong. Please try again.'
}

export default function LoginPage({
  dark,
  onToggleTheme,
  onNavigate,
  transitionClass,
  embedded = false,
}) {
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
      activeMode="login"
      onSwitchMode={onNavigate}
      transitionClass={transitionClass}
      embedded={embedded}
      title="Welcome Back"
      subtitle="Continue your academic journey"
      footer={
        <>
          Don&apos;t have an account?{' '}
          <button
            type="button"
            onClick={() => onNavigate('signup')}
            className="font-bold text-[#0B2A3D] underline-offset-2 hover:underline"
          >
            Sign Up
          </button>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
        <Alert dark={dark}>{formError}</Alert>
        <Field
          dark={dark}
          icon={Mail}
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="Enter your email"
          error={errors.email}
        />
        <PasswordField
          dark={dark}
          icon={Lock}
          label="Password"
          autoComplete="current-password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder="Enter your password"
          error={errors.password}
        />
        <div className="text-right">
          <button
            type="button"
            onClick={() => onNavigate('forgot')}
            className="text-xs font-semibold text-[#104E6F] hover:text-[#0B2A3D] sm:text-sm"
          >
            Forgot Password?
          </button>
        </div>
        <SubmitButton dark={dark} loading={loading} loadingText="Logging in...">
          <span>Login</span>
          <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
        </SubmitButton>
      </form>
    </AuthShell>
  )
}
