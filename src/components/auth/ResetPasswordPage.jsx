import { useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { AuthShell, PasswordField, SubmitButton, Alert } from './AuthLayout'
import { validatePassword } from './SignUpPage'

export default function ResetPasswordPage({ dark, onToggleTheme, onDone }) {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)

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
    const { error } = await supabase.auth.updateUser({ password })
    setLoading(false)

    if (error) {
      setFormError(error.message)
      return
    }
    onDone()
  }

  return (
    <AuthShell
      dark={dark}
      onToggleTheme={onToggleTheme}
      onBackToLanding={() => {}}
      title="Set a new password"
      subtitle="Choose a new password for your account."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Alert dark={dark}>{formError}</Alert>
        <PasswordField dark={dark} label="New password" autoComplete="new-password" value={password}
          onChange={e => setPassword(e.target.value)} placeholder="At least 8 characters" error={errors.password} />
        <PasswordField dark={dark} label="Confirm new password" autoComplete="new-password" value={confirm}
          onChange={e => setConfirm(e.target.value)} placeholder="Re-enter password" error={errors.confirm} />
        <SubmitButton dark={dark} loading={loading} loadingText="Saving...">
          Update password
        </SubmitButton>
      </form>
    </AuthShell>
  )
}
