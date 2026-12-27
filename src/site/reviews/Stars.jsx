import { StarIcon } from '@phosphor-icons/react';
import { cn } from '../lib/cn';

const FIVE = [1, 2, 3, 4, 5];

/** Rating as five stars, filled in proportion (4.5 fills half of the fifth). */
export function Stars({ value, className, starClassName = 'size-4', label = `${value} out of 5 stars` }) {
  const row = (tone) => (
    <span className={cn('flex w-max gap-0.5', tone)}>
      {FIVE.map((n) => (
        <StarIcon key={n} weight="fill" className={starClassName} />
      ))}
    </span>
  );
  return (
    <span role="img" aria-label={label} className={cn('relative inline-flex w-max shrink-0', className)}>
      {row('text-ink-500')}
      <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${(value / 5) * 100}%` }}>
        {row('text-gold-400')}
      </span>
    </span>
  );
}
