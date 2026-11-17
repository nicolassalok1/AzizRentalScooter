// This flag controls UI only. Supabase validates the session on every password update.
const KEY = 'aziz-password-recovery'
let required = false
const listeners = new Set<() => void>()

try {
  const hash = new URLSearchParams(window.location.hash.slice(1))
  required = hash.get('type') === 'recovery' || hash.has('error') || sessionStorage.getItem(KEY) === '1'
  if (required) sessionStorage.setItem(KEY, '1')
} catch {
  // A browser may disable sessionStorage. The in-memory flag still works.
}

export function getPasswordRecoveryRequired() {
  return required
}

export function subscribePasswordRecovery(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

export function setPasswordRecoveryRequired(value: boolean) {
  required = value
  try {
    if (value) sessionStorage.setItem(KEY, '1')
    else sessionStorage.removeItem(KEY)
  } catch { /* Storage is optional, never store passwords or tokens here. */ }
  listeners.forEach((listener) => listener())
}

// Run only AFTER the SDK's initialization promise settles. Successful implicit
// callbacks are cleared by the SDK; this also cleans failed/expired callbacks.
export function clearAuthCallbackUrl() {
  const url = new URL(window.location.href)
  const hash = new URLSearchParams(url.hash.slice(1))
  const keys = ['access_token', 'refresh_token', 'provider_token', 'provider_refresh_token',
    'token_type', 'expires_in', 'expires_at', 'type', 'error', 'error_code', 'error_description']
  const authHash = hash.has('access_token') || hash.has('refresh_token') || hash.has('error') || hash.get('type') === 'recovery'
  const authQuery = url.searchParams.has('code') || url.searchParams.has('error')
  if (!authHash && !authQuery) return
  if (authHash) {
    keys.forEach((key) => hash.delete(key))
    url.hash = hash.toString()
  }
  if (authQuery) {
    ;['code', 'error', 'error_code', 'error_description'].forEach((key) => url.searchParams.delete(key))
  }
  window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`)
}
