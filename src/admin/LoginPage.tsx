import { useEffect, useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { AlertCircle, ArrowLeft, Loader2, Lock } from 'lucide-react'
import { useAuth } from '../lib/auth'

export function AdminLoginPage() {
  const { signIn, session, loading } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!loading && session) void navigate({ to: '/admin' })
  }, [loading, session, navigate])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      await signIn(email, password)
      await navigate({ to: '/admin' })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed')
      setSubmitting(false)
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-teal-deep px-5">
      <div className="w-full max-w-sm">
        <Link
          to="/"
          className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-ivory/60 transition-colors hover:text-amber"
        >
          <ArrowLeft className="size-3.5" />
          Back to the site
        </Link>

        <div className="mt-6 rounded-3xl bg-shell p-8 shadow-lift">
          <span className="grid size-12 place-items-center rounded-2xl bg-teal-mist text-teal-deep">
            <Lock className="size-5" />
          </span>
          <h1 className="mt-5 font-display text-3xl font-semibold tracking-tight">
            AZIZ<span className="text-sunset">.</span> admin
          </h1>
          <p className="mt-2 text-sm text-ink-soft">Manage your fleet, schedule and bookings.</p>

          <form onSubmit={handleSubmit} className="mt-7">
            <label className="block">
              <span className="overline-chip text-ink-soft">Email</span>
              <input
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-ink/15 bg-white px-4 py-3 outline-none transition-colors focus:border-teal focus:ring-2 focus:ring-teal/20"
              />
            </label>

            <label className="mt-4 block">
              <span className="overline-chip text-ink-soft">Password</span>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-ink/15 bg-white px-4 py-3 outline-none transition-colors focus:border-teal focus:ring-2 focus:ring-teal/20"
              />
            </label>

            {error && (
              <p className="mt-4 flex items-start gap-2 rounded-xl border border-sunset/30 bg-sunset/10 px-4 py-3 text-sm text-sunset">
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-ink py-3.5 font-semibold text-ivory transition-colors hover:bg-teal-deep disabled:opacity-60"
            >
              {submitting && <Loader2 className="size-4 animate-spin" />}
              Sign in
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
