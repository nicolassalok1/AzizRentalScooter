import { useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Loader2, Lock } from 'lucide-react'
import { useAuth } from '../lib/auth'
import { supabase } from '../lib/supabase'
import { setPasswordRecoveryRequired } from '../lib/passwordRecovery'
import { changePassword, revokePasswordSessions, validateNewPassword } from '../lib/passwordChange'

export function ResetPasswordPage() {
  const { session, loading } = useAuth()
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [updated, setUpdated] = useState(false)
  const [complete, setComplete] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inFlight = useRef(false)

  async function submit(event: React.FormEvent, revokeOnly = false) {
    event.preventDefault()
    if (inFlight.current) return
    const validation = updated || revokeOnly ? null : validateNewPassword(password, confirmation)
    if (validation) { setError(validation); return }
    inFlight.current = true
    setBusy(true)
    setError(null)
    let passwordWasUpdated = updated
    try {
      if (!passwordWasUpdated && !revokeOnly) {
        await changePassword(supabase.auth, password)
        passwordWasUpdated = true
        setUpdated(true)
        setPassword('')
        setConfirmation('')
      }
      await revokePasswordSessions(supabase.auth)
      setComplete(true)
    } catch {
      setError(revokeOnly
        ? 'Signing out all sessions could not be confirmed. Sign in again if your session expired, then retry this action.'
        : passwordWasUpdated
        ? 'Your password was changed, but signing out all sessions could not be confirmed. Retry below. If your session expired, sign in with the new password and return here.'
        : 'Password change could not be confirmed. Use a strong new password and a fresh recovery link or sign-in session, then try again.')
    } finally {
      inFlight.current = false
      setBusy(false)
    }
  }

  const leave = () => setPasswordRecoveryRequired(false)
  return (
    <div className="grid min-h-screen place-items-center bg-teal-deep px-5 py-10">
      <div className="w-full max-w-md rounded-3xl bg-shell p-8 shadow-lift">
        <Lock className="size-6 text-teal-deep" />
        <h1 className="mt-5 font-display text-3xl font-semibold">Set a new password</h1>
        <p className="mt-3 text-sm text-ink-soft">Choose a unique password you have never shared. After saving, all sessions will be signed out. Existing access tokens may remain valid until they expire.</p>
        {complete ? (
          <div className="mt-6" role="status">
            <p>{updated ? 'Password changed. Session sign-out completed. Sign in again with your new password.' : 'Session sign-out completed. No password change was requested.'}</p>
            <Link to="/admin/login" onClick={leave} className="mt-5 inline-block font-semibold text-teal-deep">Back to sign in</Link>
          </div>
        ) : loading && !updated ? (
          <p className="mt-6 flex items-center gap-2" role="status"><Loader2 className="size-4 animate-spin" /> Checking your session…</p>
        ) : !session && !updated ? (
          <div className="mt-6" role="alert">
            <p>No valid session. Open a fresh password recovery link, or sign in to change your password. No email has been sent by this page.</p>
            <Link to="/admin/login" onClick={leave} className="mt-5 inline-block font-semibold text-teal-deep">Back to sign in</Link>
          </div>
        ) : (
          <form className="mt-6" onSubmit={submit}>
            {session?.user.email && <p className="mb-4 break-all text-sm text-ink-soft">Account: {session.user.email}</p>}
            {!updated && <>
              <label className="block text-sm font-medium">New password
                <input type="password" required minLength={12} autoComplete="new-password" value={password} disabled={busy} onChange={(e) => setPassword(e.target.value)} className="mt-2 w-full rounded-xl border border-ink/15 bg-white px-4 py-3" />
              </label>
              <label className="mt-4 block text-sm font-medium">Confirm new password
                <input type="password" required minLength={12} autoComplete="new-password" value={confirmation} disabled={busy} onChange={(e) => setConfirmation(e.target.value)} className="mt-2 w-full rounded-xl border border-ink/15 bg-white px-4 py-3" />
              </label>
              <p className="mt-2 text-xs text-ink-soft">At least 12 characters. A password manager can generate and save one for you.</p>
            </>}
            {error && <p role="alert" className="mt-4 rounded-xl bg-sunset/10 p-3 text-sm text-sunset">{error}</p>}
            <button type="submit" disabled={busy} className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-ink px-4 py-3.5 font-semibold text-ivory disabled:opacity-60">
              {busy && <Loader2 className="size-4 animate-spin" />}
              {updated ? 'Retry signing out all sessions' : 'Save password and sign out'}
            </button>
            {!updated && <button type="button" disabled={busy} onClick={(event) => void submit(event, true)} className="mt-4 w-full rounded-full border border-ink/20 px-4 py-3 text-sm font-semibold disabled:opacity-60">Sign out all sessions only</button>}
            {!busy && <Link to="/admin/login" onClick={leave} className="mt-4 inline-block text-sm text-ink-soft">Back to sign in</Link>}
          </form>
        )}
      </div>
    </div>
  )
}
