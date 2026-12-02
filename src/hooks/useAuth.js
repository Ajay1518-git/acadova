import { useCallback, useEffect, useState } from 'react'
import { Capacitor } from '@capacitor/core'
import { App as CapacitorApp } from '@capacitor/app'
import { supabase } from '../lib/supabaseClient'
import { formatAuthRedirectError, parseAuthUrl } from '../lib/authRedirect'

function getInitialWebAuthState() {
  if (Capacitor.isNativePlatform() || typeof window === 'undefined') {
    return { error: '', hadAuthParams: false, isRecoveryUrl: false }
  }

  const parsed = parseAuthUrl(window.location.href)
  if (parsed.error || parsed.errorCode || parsed.errorDescription) {
    return {
      error: formatAuthRedirectError(parsed),
      hadAuthParams: true,
      isRecoveryUrl: parsed.isRecovery,
    }
  }

  return {
    error: '',
    hadAuthParams: Boolean(parsed.code || parsed.accessToken || parsed.tokenHash),
    isRecoveryUrl: parsed.isRecovery,
  }
}

function cleanWebAuthUrl() {
  if (typeof window === 'undefined' || Capacitor.isNativePlatform()) return
  if (window.location.search || window.location.hash) {
    window.history.replaceState({}, '', window.location.pathname)
  }
}

export default function useAuth() {
  const [initialWeb] = useState(getInitialWebAuthState)
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(Boolean(supabase))
  const [recovery, setRecovery] = useState(false)
  const [authError, setAuthError] = useState(initialWeb.error)

  useEffect(() => {
    if (!supabase) return undefined

    let active = true
    let sawRecoveryEvent = false

    if (initialWeb.error) {
      cleanWebAuthUrl()
    }

    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return

      if (error && !initialWeb.error) {
        setAuthError(formatAuthRedirectError({ errorDescription: error.message }))
      } else if (
        !data.session &&
        initialWeb.hadAuthParams &&
        !initialWeb.error &&
        !sawRecoveryEvent
      ) {
        setAuthError(
          initialWeb.isRecoveryUrl
            ? 'This password reset link is invalid, expired, or was opened in a different browser. Please request a new one.'
            : 'This authentication link is invalid or has expired. Please try again.'
        )
        cleanWebAuthUrl()
      }

      setSession(data.session)
      setLoading(false)
    })

    // Keep this callback synchronous: only set state here.
    const { data: listener } = supabase.auth.onAuthStateChange(
      (event, nextSession) => {
        setSession(nextSession)
        if (event === 'PASSWORD_RECOVERY') {
          sawRecoveryEvent = true
          setRecovery(true)
          setAuthError('')
          cleanWebAuthUrl()
        }
        if (event === 'SIGNED_OUT') setRecovery(false)
        setLoading(false)
      }
    )

    let appUrlHandle = null

    const handleNativeUrl = async rawUrl => {
      if (!active || !rawUrl) return
      const parsed = parseAuthUrl(rawUrl)

      if (parsed.error || parsed.errorCode || parsed.errorDescription) {
        setAuthError(formatAuthRedirectError(parsed))
        return
      }

      if (parsed.accessToken && parsed.refreshToken) {
        const { error } = await supabase.auth.setSession({
          access_token: parsed.accessToken,
          refresh_token: parsed.refreshToken,
        })
        if (!active) return
        if (error) {
          setAuthError(formatAuthRedirectError({ errorDescription: error.message }))
        } else if (parsed.isRecovery) {
          setRecovery(true)
          setAuthError('')
        }
        return
      }

      if (parsed.code) {
        const { error } = await supabase.auth.exchangeCodeForSession(parsed.code)
        if (!active) return
        if (error) {
          setAuthError(formatAuthRedirectError({ errorDescription: error.message }))
        } else if (parsed.isRecovery) {
          setRecovery(true)
          setAuthError('')
        }
        return
      }

      if (parsed.tokenHash && parsed.type) {
        const { error } = await supabase.auth.verifyOtp({
          token_hash: parsed.tokenHash,
          type: parsed.type,
        })
        if (!active) return
        if (error) {
          setAuthError(formatAuthRedirectError({ errorDescription: error.message }))
        } else if (parsed.isRecovery) {
          setRecovery(true)
          setAuthError('')
        }
      }
    }

    if (Capacitor.isNativePlatform()) {
      CapacitorApp.getLaunchUrl().then(launch => {
        if (launch?.url) handleNativeUrl(launch.url)
      })
      appUrlHandle = CapacitorApp.addListener('appUrlOpen', ({ url }) => {
        handleNativeUrl(url)
      })
    }

    return () => {
      active = false
      listener.subscription.unsubscribe()
      if (appUrlHandle) {
        appUrlHandle.then(handle => handle.remove())
      }
    }
  }, [initialWeb])

  const signOut = useCallback(async () => {
    if (supabase) await supabase.auth.signOut()
  }, [])

  const clearRecovery = useCallback(() => setRecovery(false), [])
  const clearAuthError = useCallback(() => setAuthError(''), [])

  return { session, loading, recovery, authError, clearRecovery, clearAuthError, signOut }
}
