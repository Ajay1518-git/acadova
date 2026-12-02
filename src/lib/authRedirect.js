import { Capacitor } from '@capacitor/core'

const NATIVE_SCHEME = 'com.acadova.app'
const NATIVE_RESET_URL = `${NATIVE_SCHEME}://reset-password`
const NATIVE_AUTH_URL = `${NATIVE_SCHEME}://auth-callback`

/**
 * Returns the appropriate redirect URL for Supabase auth emails.
 * Uses a custom URL scheme on Capacitor native platforms and the
 * configured/current origin on web.
 */
export function getAuthRedirectUrl(flow = 'auth') {
  if (Capacitor.isNativePlatform()) {
    if (import.meta.env.VITE_AUTH_REDIRECT_URL_NATIVE) {
      return import.meta.env.VITE_AUTH_REDIRECT_URL_NATIVE
    }
    return flow === 'recovery' ? NATIVE_RESET_URL : NATIVE_AUTH_URL
  }

  if (import.meta.env.VITE_AUTH_REDIRECT_URL) {
    return import.meta.env.VITE_AUTH_REDIRECT_URL
  }

  return typeof window !== 'undefined' ? window.location.origin : ''
}

/**
 * Parses Supabase auth parameters from either query string or hash fragment.
 * Works for both https:// web URLs and custom-scheme Capacitor deep links.
 */
export function parseAuthUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return {
      error: '',
      errorCode: '',
      errorDescription: '',
      accessToken: '',
      refreshToken: '',
      code: '',
      tokenHash: '',
      type: '',
      isRecovery: false,
    }
  }

  const hashIndex = rawUrl.indexOf('#')
  const queryIndex = rawUrl.indexOf('?')

  const queryPart =
    queryIndex !== -1
      ? rawUrl.slice(queryIndex + 1, hashIndex !== -1 && hashIndex > queryIndex ? hashIndex : undefined)
      : ''
  const hashPart = hashIndex !== -1 ? rawUrl.slice(hashIndex + 1) : ''

  const queryParams = new URLSearchParams(queryPart)
  const hashParams = new URLSearchParams(hashPart)

  const getParam = key => hashParams.get(key) || queryParams.get(key) || ''

  const error = getParam('error')
  const errorCode = getParam('error_code')
  const errorDescription = getParam('error_description')
  const accessToken = getParam('access_token')
  const refreshToken = getParam('refresh_token')
  const code = getParam('code')
  const tokenHash = getParam('token_hash')
  const type = getParam('type')

  const basePath = rawUrl.split('#')[0].split('?')[0].toLowerCase()
  const isRecovery = type === 'recovery' || basePath.includes('reset-password')

  return {
    error,
    errorCode,
    errorDescription,
    accessToken,
    refreshToken,
    code,
    tokenHash,
    type,
    isRecovery,
  }
}

/**
 * Converts Supabase auth redirect error parameters into a user-friendly message.
 */
export function formatAuthRedirectError({ error, errorCode, errorDescription }) {
  const combined = `${errorCode} ${error} ${errorDescription}`.toLowerCase()

  if (combined.includes('otp_expired') || combined.includes('expired')) {
    return 'This password reset link has expired. Please request a new one.'
  }

  if (
    combined.includes('access_denied') ||
    combined.includes('invalid') ||
    combined.includes('already') ||
    combined.includes('used')
  ) {
    return 'This password reset link is invalid or has already been used. Please request a new one.'
  }

  if (errorDescription) {
    return errorDescription.replace(/\+/g, ' ')
  }

  return 'The authentication link could not be verified. Please request a new reset link.'
}
