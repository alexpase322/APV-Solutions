import { useRef } from 'react';
import { useInView } from 'motion/react';
import { cn } from '../lib/cn';
import { ReviewCard } from '../reviews/ReviewCard';
import { Stars } from '../reviews/Stars';
import { HOW_REVIEWS_WORK, averageText, reviewCount } from '../reviews/text';
import { useReviews } from '../reviews/useReviews';
import { Container, Reveal, Section, SectionHeading } from '../ui/primitives';

const SHOWN = 4;

/** Home "What clients say": the latest reviews. The section doesn't exist until the first one is published. */
export default function ReviewsSection() {
  const ref = useRef(null);
  const near = useInView(ref, { once: true, margin: '1200px 0px' });
  const { items, summary } = useReviews({ enabled: near });

  if (!summary?.count) return <div ref={ref} aria-hidden="true" />;

  // The newest ones, first those that say something
  const latest = [...items.filter((r) => r.comment), ...items.filter((r) => !r.comment)].slice(0, SHOWN);
  return (
    <Section id="client-reviews" aria-labelledby="client-reviews-title">
      <Container>
        <SectionHeading id="client-reviews-title" layout="split" eyebrow="Reviews" title="What *our clients* say" description={HOW_REVIEWS_WORK} />
        <p className="mt-10 flex flex-wrap items-center gap-x-3 gap-y-2 text-[15px] text-ink-200">
          <span className="nums text-3xl font-semibold tracking-[-0.04em] text-ink-50">{averageText(summary.average)}</span>
          <Stars value={summary.average} starClassName="size-5" />
          {reviewCount(summary.count)}
        </p>
        <Reveal as="ul" className={cn('mt-8 grid items-start gap-4 sm:gap-5', latest.length > 1 && 'md:grid-cols-2')}>
          {latest.map((review) => (
            <li key={review.id} className={cn(latest.length === 1 && 'max-w-2xl')}>
              <ReviewCard review={review} />
            </li>
          ))}
        </Reveal>
      </Container>
    </Section>
  );
}
