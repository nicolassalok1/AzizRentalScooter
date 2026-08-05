import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AlertTriangle, ExternalLink, Loader2, Plus, Trash2 } from 'lucide-react'
import { deleteReview, fetchAllReviews, upsertReview } from '../lib/api'
import { useSettings } from '../lib/hooks'
import { StarIcon } from '../components/icons'
import type { Review, ServiceKind } from '../lib/types'

const field =
  'w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-teal'
const label = 'overline-chip text-ink-soft'

const KINDS: { value: ServiceKind | ''; label: string }[] = [
  { value: '', label: 'General' },
  { value: 'rental', label: 'Rental' },
  { value: 'taxi', label: 'Scooter taxi' },
  { value: 'lesson', label: 'Lesson' },
]

function ReviewRow({ review, index }: { review: Review; index: number }) {
  const qc = useQueryClient()
  const [draft, setDraft] = useState(review)
  useEffect(() => setDraft(review), [review])

  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: ['admin-reviews'] })
    void qc.invalidateQueries({ queryKey: ['reviews'] })
  }

  const save = useMutation({
    // Passer en 'google' retire l'étiquette « placeholder » automatiquement
    mutationFn: () =>
      upsertReview({
        ...draft,
        source: draft.body !== review.body || review.source !== 'placeholder' ? 'google' : draft.source,
      }),
    onSuccess: invalidate,
  })
  const remove = useMutation({ mutationFn: () => deleteReview(review.id), onSuccess: invalidate })

  const isPlaceholder = review.source === 'placeholder'

  return (
    <article
      className={`rounded-2xl border bg-shell p-5 shadow-card ${
        isPlaceholder ? 'border-amber/50' : 'border-ink/5'
      }`}
    >
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="grid size-8 place-items-center rounded-lg bg-teal-mist font-mono text-xs font-semibold text-teal-deep">
            {index + 1}
          </span>
          {isPlaceholder && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber/20 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-ink">
              <AlertTriangle className="size-3" />
              Example — replace
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={draft.active}
              onChange={(e) => setDraft({ ...draft, active: e.target.checked })}
              className="size-4 accent-teal"
            />
            Visible
          </label>
          <button
            onClick={() => remove.mutate()}
            aria-label="Delete review"
            className="grid size-9 place-items-center rounded-lg text-ink-soft transition-colors hover:bg-sunset/10 hover:text-sunset"
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      </header>

      <div className="mt-4 grid gap-3 sm:grid-cols-4">
        <div>
          <span className={label}>Author</span>
          <input
            className={`${field} mt-1.5`}
            value={draft.author}
            onChange={(e) => setDraft({ ...draft, author: e.target.value })}
          />
        </div>
        <div>
          <span className={label}>Country</span>
          <input
            className={`${field} mt-1.5`}
            value={draft.country}
            onChange={(e) => setDraft({ ...draft, country: e.target.value })}
          />
        </div>
        <div>
          <span className={label}>Flag emoji</span>
          <input
            className={`${field} mt-1.5`}
            value={draft.flag}
            onChange={(e) => setDraft({ ...draft, flag: e.target.value })}
            placeholder="🇦🇺"
          />
        </div>
        <div>
          <span className={label}>Stars</span>
          <select
            className={`${field} mt-1.5`}
            value={draft.rating}
            onChange={(e) => setDraft({ ...draft, rating: Number(e.target.value) })}
          >
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-4">
          <span className={label}>Review</span>
          <textarea
            rows={3}
            className={`${field} mt-1.5 resize-y`}
            value={draft.body}
            onChange={(e) => setDraft({ ...draft, body: e.target.value })}
          />
        </div>

        <div className="sm:col-span-2">
          <span className={label}>Badge (bike or trip)</span>
          <input
            className={`${field} mt-1.5`}
            value={draft.context}
            onChange={(e) => setDraft({ ...draft, context: e.target.value })}
            placeholder="Honda Scoopy"
          />
        </div>
        <div>
          <span className={label}>Service</span>
          <select
            className={`${field} mt-1.5`}
            value={draft.service_kind ?? ''}
            onChange={(e) =>
              setDraft({ ...draft, service_kind: (e.target.value || null) as ServiceKind | null })
            }
          >
            {KINDS.map((k) => (
              <option key={k.value} value={k.value}>
                {k.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <span className={label}>Order</span>
          <input
            type="number"
            className={`${field} mt-1.5`}
            value={draft.sort_order}
            onChange={(e) => setDraft({ ...draft, sort_order: Number(e.target.value) })}
          />
        </div>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <button
          onClick={() => save.mutate()}
          disabled={save.isPending}
          className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-ivory transition-colors hover:bg-teal-deep disabled:opacity-60"
        >
          {save.isPending && <Loader2 className="size-4 animate-spin" />}
          Save
        </button>
        <span className="flex text-amber" aria-hidden="true">
          {Array.from({ length: draft.rating }).map((_, i) => (
            <StarIcon key={i} className="size-4" />
          ))}
        </span>
      </div>
    </article>
  )
}

export function ReviewsPage() {
  const qc = useQueryClient()
  const { settings } = useSettings()
  const { data, isLoading } = useQuery({ queryKey: ['admin-reviews'], queryFn: fetchAllReviews })

  const add = useMutation({
    mutationFn: () =>
      upsertReview({
        author: '',
        country: '',
        flag: '',
        rating: 5,
        body: '',
        context: '',
        service_kind: null,
        source: 'google',
        sort_order: (data?.length ?? 0) + 1,
        active: true,
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin-reviews'] })
      void qc.invalidateQueries({ queryKey: ['reviews'] })
    },
  })

  const placeholders = data?.filter((r) => r.source === 'placeholder').length ?? 0

  return (
    <div className="mx-auto max-w-4xl">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="overline-chip text-sunset">Back office</p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight">Reviews</h1>
          <p className="mt-2 max-w-[58ch] text-ink-soft">
            What shows in the &laquo;&nbsp;Riders love us&nbsp;&raquo; section. Copy your real
            reviews across from Google — the orange ones are examples.
          </p>
        </div>
        <button
          onClick={() => add.mutate()}
          className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 font-semibold text-ivory transition-colors hover:bg-teal-deep"
        >
          <Plus className="size-4" />
          Add a review
        </button>
      </header>

      {placeholders > 0 && (
        <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-amber/40 bg-amber/10 px-5 py-4">
          <AlertTriangle className="size-5 shrink-0 text-amber" />
          <p className="min-w-0 flex-1 text-sm">
            <strong>{placeholders} example reviews</strong> are still live on the site. Replace them
            with real ones before promoting the page.
          </p>
          {settings.google_reviews_url && (
            <a
              href={settings.google_reviews_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal underline-offset-4 hover:underline"
            >
              Open Google listing
              <ExternalLink className="size-3.5" />
            </a>
          )}
        </div>
      )}

      {isLoading ? (
        <div className="mt-10 grid place-items-center py-16">
          <Loader2 className="size-7 animate-spin text-teal" />
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {data?.map((r, i) => <ReviewRow key={r.id} review={r} index={i} />)}
        </div>
      )}
    </div>
  )
}
