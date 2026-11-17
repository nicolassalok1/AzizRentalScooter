export function validateNewPassword(password: string, confirmation: string): string | null {
  if (password.length < 12) return 'Use at least 12 characters for your new password.'
  if (password !== confirmation) return 'The passwords do not match.'
  return null
}

type AuthClient = {
  getUser: () => Promise<{ data: { user: unknown }; error: unknown }>
  updateUser: (attributes: { password: string }) => Promise<{ error: unknown }>
  signOut: (options: { scope: 'global' }) => Promise<{ error: unknown }>
}

// Never return backend errors that could contain authentication details.
export async function changePassword(auth: AuthClient, password: string) {
  const { data, error: sessionError } = await auth.getUser()
  if (sessionError || !data.user) throw new Error('Your session has expired. Open a new recovery link or sign in again.')
  const { error } = await auth.updateUser({ password })
  if (error) throw new Error('Password not changed. Use a different strong password, or open a fresh recovery link if verification is required.')
}

export async function revokePasswordSessions(auth: Pick<AuthClient, 'getUser' | 'signOut'>) {
  // signOut can otherwise succeed as a local no-op after the session has expired.
  const { data, error: sessionError } = await auth.getUser()
  if (sessionError || !data.user) throw new Error('Your password was changed, but session revocation requires a valid session. Sign in with your new password and retry.')
  const { error } = await auth.signOut({ scope: 'global' })
  if (error) throw new Error('Your password was changed, but signing out all sessions could not be confirmed. Retry below.')
}
