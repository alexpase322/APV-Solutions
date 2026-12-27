import { SealCheckIcon } from '@phosphor-icons/react';
import { cn } from '../lib/cn';
import { Stars } from './Stars';

const DATE = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric' });

/** One published review, with APV's reply if there is one. */
export function ReviewCard({ review, className }) {
  return (
    <figure className={cn('surface flex flex-col rounded-3xl p-5 sm:p-6', className)}>
      <Stars value={review.rating} />
      {review.comment && (
        <blockquote className="mt-4 whitespace-pre-line text-base leading-relaxed text-ink-50 [overflow-wrap:anywhere]">{review.comment}</blockquote>
      )}
      <figcaption className="mt-4 text-sm leading-relaxed text-ink-200 [overflow-wrap:anywhere]">
        <span className="block text-[15px] font-medium text-ink-50">{review.name}</span>
        {review.about} · <time dateTime={review.date}>{DATE.format(new Date(review.date))}</time>
        {review.verified && (
          <span className="mt-1 flex items-center gap-1.5 text-sage-200">
            <SealCheckIcon weight="fill" className="size-4" aria-hidden="true" /> Verified purchase
          </span>
        )}
      </figcaption>
      {review.reply && (
        <div className="mt-5 rounded-2xl bg-white/[0.04] px-4 py-3 text-[15px] leading-relaxed text-ink-100 [overflow-wrap:anywhere]">
          <p className="mb-1 text-sm font-medium text-ink-50">Reply from APV</p>
          <p className="whitespace-pre-line">{review.reply}</p>
        </div>
      )}
    </figure>
  );
}
