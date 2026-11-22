import { useState } from 'react'
import { supabase } from '../lib/supabaseClient'

function Settings({ user, theme, onToggleTheme, onBack, onLogout }) {
  const dark = theme === 'dark'

  const savedName = user?.user_metadata?.full_name || ''
  const [name, setName] = useState(savedName)
  const [currentName, setCurrentName] = useState(savedName)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  const styles = dark
    ? {
        page: 'bg-[#151B1A] text-[#E7F0EC]',
        card: 'bg-[#1D2724] border-[#34433D]',
        surface: 'bg-[#222E2A] border-[#34433D]',
        muted: 'text-[#9BAFA6]',
        accent: 'text-[#91D9BA]',
        border: 'border-[#34433D]',
        button: 'bg-[#29483D] text-[#A9E8CB] hover:bg-[#345A4B]',
        input: 'bg-[#151B1A] border-[#34433D] text-[#E7F0EC] focus:border-[#91D9BA]',
        avatar: 'bg-[#29483D] text-[#A9E8CB]',
        danger: 'border-red-400/40 text-red-300 hover:bg-red-500/10',
      }
    : {
        page: 'bg-[#EAF1F7] text-[#263746]',
        card: 'bg-white border-[#D4E1EC]',
        surface: 'bg-[#F3F7FA] border-[#D4E1EC]',
        muted: 'text-[#718497]',
        accent: 'text-[#55758C]',
        border: 'border-[#D4E1EC]',
        button: 'bg-[#263746] text-white hover:bg-[#3A5267]',
        input: 'bg-white border-[#D4E1EC] text-[#263746] focus:border-[#55758C]',
        avatar: 'bg-[#263746] text-white',
        danger: 'border-red-300 text-red-700 hover:bg-red-50',
      }

  const displayName = currentName || 'Student'
  const initial = displayName.trim().charAt(0).toUpperCase()
  const changed = name.trim() !== currentName && name.trim() !== ''

  const memberSince = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : ''

  const handleSaveName = async event => {
    event.preventDefault()
    const cleanName = name.trim()

    if (!cleanName) {
      setMessage({ type: 'error', text: 'Name cannot be empty.' })
      return
    }

    setSaving(true)
    setMessage({ type: '', text: '' })

    const { error } = await supabase.auth.updateUser({
      data: { full_name: cleanName },
    })

    if (error) {
      setSaving(false)
      setMessage({ type: 'error', text: error.message })
      return
    }

    // Keep the profiles table in step (best effort, RLS allows only own row).
    await supabase
      .from('profiles')
      .update({ full_name: cleanName })
      .eq('id', user.id)

    setSaving(false)
    setCurrentName(cleanName)
    setName(cleanName)
    setMessage({ type: 'success', text: 'Name updated.' })
  }

  const handleLogout = () => {
    if (window.confirm('Logout from ACADOVA?')) onLogout()
  }

  return (
    <div className={`min-h-screen p-5 md:p-9 ${styles.page}`}>
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <button
            onClick={onBack}
            className={`mb-6 rounded-xl border px-4 py-2 text-sm ${styles.border} ${styles.card}`}
          >
            ← Back to Dashboard
          </button>

          <p className={`text-sm ${styles.accent}`}>ACADOVA / ACCOUNT</p>
          <h1 className="mt-2 text-3xl font-bold">Settings</h1>
          <p className={`mt-2 text-sm ${styles.muted}`}>
            Manage your profile and account.
          </p>
        </div>

        <button
          onClick={onToggleTheme}
          className={`rounded-xl border px-4 py-2 text-sm ${styles.border} ${styles.card}`}
        >
          {dark ? '☀ Light Mode' : '☾ Dark Mode'}
        </button>
      </header>

      <main className="mt-8 w-full space-y-5">
        {/* PROFILE */}
        <section className={`rounded-2xl border p-6 ${styles.card}`}>
          <p className={`text-xs font-semibold tracking-widest ${styles.muted}`}>
            PROFILE
          </p>

          <div className="mt-5 flex items-center gap-4">
            <div
              className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-xl font-bold ${styles.avatar}`}
            >
              {initial}
            </div>

            <div className="min-w-0">
              <p className="truncate text-lg font-semibold">{displayName}</p>
              <p className={`truncate text-sm ${styles.muted}`}>{user?.email}</p>
            </div>
          </div>

          <form onSubmit={handleSaveName} className="mt-6 space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium">Full name</span>
              <input
                value={name}
                onChange={event => {
                  setName(event.target.value)
                  setMessage({ type: '', text: '' })
                }}
                placeholder="Your name"
                className={`mt-1.5 w-full rounded-xl border px-4 py-3 text-sm outline-none transition ${styles.input}`}
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium">Email</span>
              <input
                value={user?.email || ''}
                readOnly
                className={`mt-1.5 w-full cursor-not-allowed rounded-xl border px-4 py-3 text-sm opacity-70 outline-none ${styles.surface}`}
              />
            </label>
            </div>

            {memberSince && (
              <p className={`text-xs ${styles.muted}`}>
                Member since {memberSince}
              </p>
            )}

            {message.text && (
              <p
                role={message.type === 'error' ? 'alert' : 'status'}
                className={`text-sm ${
                  message.type === 'error'
                    ? dark
                      ? 'text-red-300'
                      : 'text-red-600'
                    : styles.accent
                }`}
              >
                {message.text}
              </p>
            )}

            <button
              type="submit"
              disabled={!changed || saving}
              className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${styles.button}`}
            >
              {saving ? 'Saving...' : 'Save changes'}
            </button>
          </form>
        </section>

        {/* LOGOUT */}
        <section className={`rounded-2xl border p-6 ${styles.card}`}>
          <p className={`text-xs font-semibold tracking-widest ${styles.muted}`}>
            ACCOUNT
          </p>

          <button
            type="button"
            onClick={handleLogout}
            className={`mt-4 w-full rounded-xl border px-5 py-3 text-sm font-semibold transition ${styles.danger}`}
          >
            ⎋ Logout
          </button>
        </section>
      </main>
    </div>
  )
}

export default Settings
