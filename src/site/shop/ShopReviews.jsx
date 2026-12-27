import { StarIcon } from '@phosphor-icons/react';
import { cn } from '../lib/cn';
import { ReviewCard } from '../reviews/ReviewCard';
import { Stars } from '../reviews/Stars';
import { HOW_REVIEWS_WORK, averageText, reviewCount } from '../reviews/text';

/**
 * Customer reviews below the products: averages on the left, the list (of everything or one product) on the right.
 * Without scroll anchoring: filtering changes the list while the page is scrolling to it.
 */
export function ShopReviews({ ref, reviews, product, onShowAll }) {
  const { summary, items, stale, hasMore, more, loadingMore } = reviews;
  if (!summary?.count) return null;

  return (
    <section ref={ref} id="reviews" aria-labelledby="reviews-title" className="mt-20 [overflow-anchor:none] sm:mt-24">
      <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="lg:sticky lg:top-28 lg:col-span-4">
          <h2 id="reviews-title" className="text-3xl font-semibold tracking-[-0.035em] text-ink-50 sm:text-4xl">
            What customers say
          </h2>
          <p className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="nums text-4xl font-semibold tracking-[-0.04em] text-ink-50">{averageText(summary.average)}</span>
            <span>
              <Stars value={summary.average} starClassName="size-5" />
              <span className="block text-sm text-ink-200">{reviewCount(summary.count)}</span>
            </span>
          </p>
          <ul aria-label="Reviews by stars" className="mt-5 grid max-w-xs gap-2">
            {[5, 4, 3, 2, 1].map((n) => (
              <li key={n} className="nums flex items-center gap-2.5 text-sm text-ink-200">
                <span className="flex w-7 items-center gap-1">
                  {n} <StarIcon weight="fill" className="size-3 text-gold-400" aria-label="stars" />
                </span>
                <span aria-hidden="true" className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.07]">
                  <span className="block h-full rounded-full bg-gold-400" style={{ width: `${(summary.stars[n] / summary.count) * 100}%` }} />
                </span>
                <span className="w-6 text-right">{summary.stars[n]}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 max-w-[46ch] text-sm leading-relaxed text-ink-200">{HOW_REVIEWS_WORK}</p>
        </div>

        <div className="lg:col-span-8">
          {product && (
            <p className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px] text-ink-200" role="status">
              <span>
                Reviews of <strong className="font-medium text-ink-50">{product.name}</strong>
              </span>
              <button type="button" onClick={onShowAll} className="font-medium text-sage-300 underline-offset-4 hover:underline">
                Show all
              </button>
            </p>
          )}
          <ul className={cn('grid items-start gap-4 transition-opacity duration-200', items.length > 1 && 'sm:grid-cols-2', stale && 'opacity-50')}>
            {items.map((review) => (
              <li key={review.id}>
                <ReviewCard review={review} />
              </li>
            ))}
          </ul>
          {hasMore && (
            <button
              type="button"
              onClick={more}
              disabled={loadingMore}
              className="mt-6 inline-flex h-11 items-center rounded-full border border-white/10 bg-white/[0.04] px-6 text-[15px] font-medium text-ink-50 transition-colors hover:border-white/20 hover:bg-white/[0.08] disabled:opacity-60"
            >
              {loadingMore ? 'Loading…' : 'More reviews'}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
