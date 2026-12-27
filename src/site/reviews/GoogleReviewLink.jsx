import { FcGoogle } from 'react-icons/fc';
import { cn } from '../lib/cn';
import { GOOGLE_REVIEW_URL } from '../lib/site';

/**
 * Opens Google's "write a review" page for APV. Shown to every customer, whatever stars they gave here, and never
 * in exchange for anything: Google removes reviews (and profiles) that break those two rules.
 */
export function GoogleReviewLink({ className, children = 'Review us on Google' }) {
  return (
    <a
      href={GOOGLE_REVIEW_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        'inline-flex h-11 items-center justify-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] px-5 text-[15px] font-medium text-ink-50 transition-colors hover:border-white/25 hover:bg-white/[0.08]',
        className,
      )}
    >
      <FcGoogle className="size-5" aria-hidden="true" />
      {children}
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}
