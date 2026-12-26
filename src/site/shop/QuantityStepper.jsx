import { MinusIcon, PlusIcon } from '@phosphor-icons/react';
import { cn } from '../lib/cn';
import { setQuantity } from './cart';

const BUTTON = 'grid place-items-center rounded-full text-ink-50 transition-colors hover:bg-white/[0.08] disabled:pointer-events-none disabled:opacity-35';

/** − quantity + for a product in the cart. Going below 1 removes it. */
export function QuantityStepper({ product, qty, canAddMore, size = 'md', className }) {
  const button = cn(BUTTON, size === 'sm' ? 'size-9' : 'size-10');
  return (
    <div
      role="group"
      aria-label={`Quantity of ${product.name}`}
      className={cn('inline-flex items-center rounded-full border border-white/10 bg-white/[0.04] p-0.5', className)}
    >
      <button type="button" className={button} onClick={() => setQuantity(product.id, qty - 1)} aria-label={qty === 1 ? `Remove ${product.name}` : `One less ${product.name}`}>
        <MinusIcon weight="bold" className="size-3.5" aria-hidden="true" />
      </button>
      <span className="nums min-w-7 text-center text-[15px] font-semibold text-ink-50" aria-live="polite">
        {qty}
      </span>
      <button type="button" className={button} disabled={!canAddMore} onClick={() => setQuantity(product.id, qty + 1)} aria-label={`One more ${product.name}`}>
        <PlusIcon weight="bold" className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
