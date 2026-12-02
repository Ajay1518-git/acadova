import { useEffect, useState } from 'react'

export default function SyncBadge() {
  const [state, setState] = useState('idle')

  useEffect(() => {
    const handler = event => setState(event.detail)
    window.addEventListener('acadova-sync', handler)
    return () => window.removeEventListener('acadova-sync', handler)
  }, [])

  useEffect(() => {
    if (state !== 'saved') return undefined
    const timer = setTimeout(() => setState('idle'), 2000)
    return () => clearTimeout(timer)
  }, [state])

  if (state === 'idle') return null

  const label = {
    saving: 'Saving...',
    saved: 'Saved to cloud',
    error: 'Not saved. Check internet, will retry.',
  }[state]

  const color =
    state === 'error'
      ? 'border-red-400/50 bg-red-500/15 text-red-500'
      : 'border-[#9FC5DF] bg-white/90 text-[#263746]'

  return (
    <div
      role="status"
      className={`fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] right-4 z-30 rounded-xl border px-3 py-2 text-xs font-medium shadow-sm backdrop-blur md:bottom-4 ${color}`}
    >
      {label}
    </div>
  )
}
