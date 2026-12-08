import { useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { AuthShell, PasswordField, SubmitButton, Alert } from './AuthLayout'
import { validatePassword } from '../../lib/authValidation'

const friendlyUpdateError = message => {
  const text = (message || '').toLowerCase()
  if (text.includes('session') || text.includes('expired') || text.includes('invalid')) {
    return 'Your reset session has expired or is invalid. Please request a new reset link.'
  }
  if (text.includes('different from the old')) {
    return 'New password must be different from your current password.'
  }
  return message || 'Unable to update password. Please try again.'
}

export default function ResetPasswordPage({
  dark,
  onToggleTheme,
  onDone,
  onCancel,
  onRequestNewLink,
  transitionClass,
  embedded = false,
}) {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async event => {
    event.preventDefault()
    setFormError('')

    const nextErrors = {}
    const issue = validatePassword(password)
    if (issue) nextErrors.password = issue
    if (confirm !== password) nextErrors.confirm = 'Passwords do not match.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setLoading(true)
    try {
      const { error } = await supabase.auth.updateUser({ password })

      if (error) {
        setFormError(friendlyUpdateError(error.message))
        return
      }
      setSuccess(true)
    } catch (err) {
      setFormError(friendlyUpdateError(err?.message))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      dark={dark}
      onToggleTheme={onToggleTheme}
      onBackToLanding={onCancel || onDone}
      transitionClass={transitionClass}
      embedded={embedded}
      title={success ? 'Password updated' : 'Set a new password'}
      subtitle={
        success
          ? 'Your ACADOVA password has been changed.'
          : 'Choose a new password for your account.'
      }
      footer={
        !success && (onRequestNewLink || onCancel) ? (
          <div className="flex items-center justify-center gap-4">
            {onRequestNewLink && (
              <button type="button" onClick={onRequestNewLink} className="font-bold text-[#0B2A3D] hover:underline">
                Request new link
              </button>
            )}
            {onCancel && (
              <button type="button" onClick={onCancel} className="font-bold text-[#0B2A3D] hover:underline">
                Back to Login
              </button>
            )}
          </div>
        ) : null
      }
    >
      {success ? (
        <div className="space-y-4">
          <Alert dark={false} kind="success">
            Your password has been updated successfully.
          </Alert>
          <button
            type="button"
            onClick={onDone}
            className="w-full rounded-full bg-gradient-to-r from-[#0B2A3D] via-[#104E6F] to-[#1E7EA0] px-4 py-3 text-sm font-semibold text-[#E6F8FF] shadow-[0_8px_22px_rgba(11,42,61,0.28)] transition hover:brightness-110"
          >
            Continue to ACADOVA
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <Alert dark={false}>{formError}</Alert>
          <PasswordField dark={dark} label="New password" autoComplete="new-password" value={password}
            onChange={e => setPassword(e.target.value)} placeholder="At least 8 characters" error={errors.password} />
          <PasswordField dark={dark} label="Confirm new password" autoComplete="new-password" value={confirm}
            onChange={e => setConfirm(e.target.value)} placeholder="Re-enter password" error={errors.confirm} />
          <p className="text-xs text-[#104E6F]">Password needs 8+ characters with a letter and a number.</p>
          <SubmitButton dark={dark} loading={loading} loadingText="Saving...">
            Update password
          </SubmitButton>
        </form>
      )}
    </AuthShell>
  )
}
