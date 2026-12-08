import { useState } from 'react'
import { ArrowRight, Check, Circle, Lock, Mail, User } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'
import { getAuthRedirectUrl } from '../../lib/authRedirect'
import { validatePassword } from '../../lib/authValidation'
import { AuthShell, Field, PasswordField, SubmitButton, Alert } from './AuthLayout'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function SignUpPage({
  dark,
  onToggleTheme,
  onNavigate,
  transitionClass,
  embedded = false,
}) {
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
        emailRedirectTo: getAuthRedirectUrl('signup'),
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

  const passwordChecks = [
    { label: '8+ characters', met: password.length >= 8 },
    { label: 'Letter', met: /[A-Za-z]/.test(password) },
    { label: 'Number', met: /[0-9]/.test(password) },
  ]

  if (verifyEmail) {
    return (
      <AuthShell
        dark={dark}
        onToggleTheme={onToggleTheme}
        onBackToLanding={() => onNavigate('landing')}
        transitionClass={transitionClass}
        embedded={embedded}
        title="Verify your email"
        subtitle={`We sent a confirmation link to ${verifyEmail}. Open it to activate your account, then login.`}
      >
        <button
          type="button"
          onClick={() => onNavigate('login')}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#0B2A3D] via-[#104E6F] to-[#1E7EA0] px-5 py-3 text-sm font-semibold text-[#E6F8FF] shadow-[0_8px_22px_rgba(11,42,61,0.28)] transition hover:brightness-110"
        >
          <span>Go to Login</span>
          <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
        </button>
        <p className="mt-4 text-center text-xs text-[#104E6F]">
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
      activeMode="signup"
      onSwitchMode={onNavigate}
      transitionClass={transitionClass}
      embedded={embedded}
      title="Create Your Account"
      subtitle="— Start your learning journey —"
      footer={
        <>
          Already have an account?{' '}
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="font-bold text-[#0B2A3D] underline-offset-2 hover:underline"
          >
            Login
          </button>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-3">
        <Alert dark={dark}>{formError}</Alert>
        <Field
          dark={dark}
          icon={User}
          label="Full Name"
          autoComplete="name"
          value={fullName}
          onChange={e => setFullName(e.target.value)}
          placeholder="Enter your full name"
          error={errors.fullName}
        />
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
          autoComplete="new-password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder="Enter your password"
          error={errors.password}
        />
        <PasswordField
          dark={dark}
          icon={Lock}
          label="Confirm Password"
          autoComplete="new-password"
          value={confirm}
          onChange={e => setConfirm(e.target.value)}
          placeholder="Confirm your password"
          error={errors.confirm}
        />

        {/* Live password requirement indicators (Panel 5) */}
        <div className="flex flex-wrap items-center justify-center gap-2 pt-0.5">
          {passwordChecks.map(({ label, met }) => (
            <span
              key={label}
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition ${
                met
                  ? 'border-[#1E7EA0]/45 bg-[#1E7EA0]/20 text-[#0B2A3D]'
                  : 'border-[#1E7EA0]/20 bg-white/45 text-[#104E6F]/80'
              }`}
            >
              {met ? (
                <Check className="h-3 w-3 text-[#104E6F]" strokeWidth={2.6} />
              ) : (
                <Circle className="h-2.5 w-2.5 opacity-60" strokeWidth={2} />
              )}
              <span>{label}</span>
            </span>
          ))}
        </div>

        <SubmitButton dark={dark} loading={loading} loadingText="Creating account...">
          <span>Create Account</span>
          <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
        </SubmitButton>
      </form>
    </AuthShell>
  )
}
