import { useState } from 'react';
import { PlusIcon } from '@phosphor-icons/react';
import { formatMoney } from '../../lib/money';
import { productById } from '../../lib/products';
import { cn } from '../lib/cn';
import { Stars } from '../reviews/Stars';
import { averageText, reviewCount } from '../reviews/text';
import { SpotlightCard } from '../ui/Cards';
import { Tag } from '../ui/primitives';
import { ProductArt } from './ProductArt';
import { QuantityStepper } from './QuantityStepper';
import { setQuantity } from './cart';

/**
 * Product for sale. Kits (several NFC products together) take the full width of the grid.
 * `rating` ({ average, count }) is undefined until the product has published reviews.
 */
export function ProductCard({ product, qty, canAddMore, rating, onShowReviews }) {
  const [photoFailed, setPhotoFailed] = useState(false);
  const kit = product.contents.reduce((n, c) => n + c.qty, 0) > 1;
  const photo = product.imageUrl && !photoFailed;

  return (
    <SpotlightCard as="article" className={cn('flex h-full flex-col overflow-hidden rounded-3xl', kit && 'md:flex-row')}>
      <div
        className={cn(
          'relative aspect-[3/2] shrink-0 overflow-hidden border-b border-white/[0.06] bg-ink-850 bg-[radial-gradient(circle_at_50%_40%,rgba(148,163,120,0.2),transparent_65%)]',
          kit && 'md:aspect-auto md:min-h-72 md:w-[54%] md:border-b-0 md:border-r',
        )}
      >
        {photo ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            onError={() => setPhotoFailed(true)}
            className="absolute inset-0 size-full object-cover"
          />
        ) : (
          <ProductArt contents={product.contents} className="absolute inset-0 p-6" />
        )}
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h2 className="text-xl font-semibold tracking-[-0.025em] text-ink-50">{product.name}</h2>
        {rating && (
          <button
            type="button"
            onClick={onShowReviews}
            className="group mt-2 inline-flex min-h-6 w-fit items-center gap-2 rounded-md text-sm text-ink-200 transition-colors hover:text-ink-50"
          >
            <Stars value={rating.average} />
            <span className="nums font-medium text-ink-50">{averageText(rating.average)}</span>
            <span className="underline-offset-4 group-hover:underline">{reviewCount(rating.count)}</span>
          </button>
        )}
        {product.description && <p className="mt-2 text-[15px] leading-relaxed text-ink-200">{product.description}</p>}
        {kit && (
          <ul aria-label="Includes" className="mt-4 flex flex-wrap gap-1.5">
            {product.contents.map(({ type, qty: units }) => (
              <li key={type}>
                <Tag>
                  {units} × {productById(type).short}
                </Tag>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-auto flex flex-wrap items-end justify-between gap-x-4 gap-y-3 pt-6">
          <p>
            <span className="nums block text-2xl font-semibold leading-none tracking-[-0.03em] text-ink-50">{formatMoney(product.priceCents)}</span>
            {product.savingsCents > 0 && (
              <span className="mt-2 block text-sm text-gold-300">Save {formatMoney(product.savingsCents)} vs. buying separately</span>
            )}
          </p>
          {qty > 0 ? (
            <QuantityStepper product={product} qty={qty} canAddMore={canAddMore} />
          ) : (
            <button
              type="button"
              disabled={!canAddMore}
              onClick={() => setQuantity(product.id, 1)}
              aria-label={`Add ${product.name} to your order`}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-sage-300 px-5 text-[15px] font-medium text-ink-950 transition-colors hover:bg-sage-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50"
            >
              <PlusIcon weight="bold" className="size-4" aria-hidden="true" /> Add
            </button>
          )}
        </div>
      </div>
    </SpotlightCard>
  );
}
