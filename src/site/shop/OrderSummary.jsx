import { useId } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircleIcon, LockSimpleIcon, ShoppingBagIcon, TruckIcon, WhatsappLogoIcon } from '@phosphor-icons/react';
import { deliveryLabel, formatMoney } from '../../lib/money';
import { cn } from '../lib/cn';
import { SITE, whatsappHref } from '../lib/site';
import { QuantityStepper } from './QuantityStepper';
import { canAdd } from './cart';

/** How far the order is from free shipping. */
function FreeShippingMeter({ subtotalCents, freeShippingCents }) {
  if (freeShippingCents === null) return null;
  const missing = freeShippingCents - subtotalCents;
  return (
    <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
      <p className="flex items-center gap-2 text-sm text-ink-100">
        <TruckIcon weight="fill" className="size-[18px] shrink-0 text-sage-300" aria-hidden="true" />
        {missing > 0 ? (
          <span>
            Add <strong className="nums font-semibold text-ink-50">{formatMoney(missing)}</strong> more for free shipping
          </span>
        ) : (
          <span className="font-medium text-ink-50">You have free shipping</span>
        )}
      </p>
      <div aria-hidden="true" className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
        <div
          className="h-full rounded-full bg-gradient-to-r from-sage-500 to-sage-300 transition-[width] duration-500 ease-out-expo"
          style={{ width: `${missing > 0 ? Math.round((subtotalCents / freeShippingCents) * 100) : 100}%` }}
        />
      </div>
    </div>
  );
}

function ShippingRows({ rates, free }) {
  return (
    <ul className="grid gap-2">
      {rates.map((rate, i) => {
        const delivery = deliveryLabel(rate);
        return (
          <li key={`${rate.name}-${i}`} className="flex items-start justify-between gap-4">
            <span className="text-ink-200">
              {rate.name}
              {delivery && <span className="block text-[13px] text-ink-200">{delivery}</span>}
            </span>
            <span className="nums shrink-0 text-ink-50">{free && i === 0 ? 'Free' : formatMoney(rate.amountCents)}</span>
          </li>
        );
      })}
    </ul>
  );
}

/** ZIP code of the customer and what USPS charges to get there. */
function ZipShipping({ shipping, inputRef, missing }) {
  const id = useId();
  const { zip, setZip, quote, loading } = shipping;
  const error = shipping.error || (missing && !zip ? 'Enter your ZIP code to see the shipping cost.' : missing && zip.length < 5 ? 'A ZIP code has 5 digits.' : '');
  return (
    <div className="grid gap-3">
      <div className="flex items-center justify-between gap-4">
        <label htmlFor={id} className="text-ink-200">
          Ship to ZIP code
        </label>
        <input
          id={id}
          ref={inputRef}
          value={zip}
          onChange={(e) => setZip(e.target.value)}
          inputMode="numeric"
          autoComplete="shipping postal-code"
          placeholder="33602"
          aria-invalid={Boolean(error)}
          aria-describedby={`${id}-result`}
          className={cn(
            'nums h-11 w-28 rounded-xl border bg-ink-900/60 px-3.5 text-right text-base text-ink-50 outline-none transition-colors placeholder:text-ink-300 focus:ring-2',
            error ? 'border-red-400/50 focus:ring-red-400/20' : 'border-white/15 focus:border-sage-300/60 focus:ring-sage-300/20',
          )}
        />
      </div>
      <div id={`${id}-result`} aria-live="polite">
        {error && <p className="text-sm leading-relaxed text-red-200">{error}</p>}
        {loading && <p className="text-sm text-ink-200">Checking the USPS price…</p>}
        {quote && (
          <>
            <ShippingRows rates={[quote]} />
            <p className="mt-2 text-[13px] leading-relaxed text-ink-200">Use this same ZIP code in your address when you pay.</p>
          </>
        )}
      </div>
    </div>
  );
}

/** Your order: lines, shipping and the button to Stripe (or to WhatsApp while online payments are off). */
export function OrderSummary({ catalog, lines, units, subtotalCents, shipping, zipRef, zipMissing, busy, error, onCheckout }) {
  const { enabled, freeShippingCents, zipShipping, maxUnits } = catalog;
  const freeShipping = freeShippingCents !== null && subtotalCents >= freeShippingCents;
  const askZip = Boolean(zipShipping) && !freeShipping;
  const rates = zipShipping ? [zipShipping] : catalog.shippingRates;
  const cheapest = askZip ? shipping.quote : rates[0]; // null until the ZIP code is known
  const atLimit = lines.some(({ product }) => !canAdd(product, units, maxUnits));

  if (!lines.length) {
    return (
      <div className="flex flex-col items-center py-8 text-center">
        <ShoppingBagIcon className="size-9 text-sage-300" aria-hidden="true" />
        <p className="mt-4 font-medium text-ink-50">Your order is empty</p>
        <p className="mt-1.5 max-w-[30ch] text-[15px] leading-relaxed text-ink-200">
          Add a product to see your total
          {enabled && freeShippingCents > 0 ? `. Shipping is free from ${formatMoney(freeShippingCents)}.` : '.'}
        </p>
      </div>
    );
  }

  const message = `Hi! I'd like to order: ${lines.map(({ product, qty }) => `${qty} x ${product.name}`).join(', ')}. (Shop total before shipping: ${formatMoney(subtotalCents)})`;

  return (
    <div className="grid gap-5">
      <ul className="grid gap-4">
        {lines.map(({ product, qty }) => (
          <li key={product.id} className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-medium leading-snug text-ink-50">{product.name}</p>
              <p className="nums mt-0.5 text-sm text-ink-200">{formatMoney(product.priceCents * qty)}</p>
            </div>
            <QuantityStepper size="sm" product={product} qty={qty} canAddMore={canAdd(product, units, maxUnits)} />
          </li>
        ))}
      </ul>
      {atLimit && (
        <p className="text-sm leading-relaxed text-ink-200">
          Online orders go up to {maxUnits} units of each NFC product.{' '}
          <a href={whatsappHref(message)} target="_blank" rel="noopener noreferrer" className="font-medium text-sage-300 underline-offset-4 hover:underline">
            Ask us for a larger order
          </a>
          .
        </p>
      )}

      {enabled && <FreeShippingMeter subtotalCents={subtotalCents} freeShippingCents={freeShippingCents} />}

      <div className="grid gap-3 border-t border-white/[0.07] pt-5 text-[15px]">
        <p className="flex justify-between gap-4">
          <span className="text-ink-200">Subtotal</span>
          <span className="nums text-ink-50">{formatMoney(subtotalCents)}</span>
        </p>
        {enabled && (askZip ? <ZipShipping shipping={shipping} inputRef={zipRef} missing={zipMissing} /> : <ShippingRows rates={rates} free={freeShipping} />)}
        {enabled && (
          <p className="flex items-baseline justify-between gap-4 border-t border-white/[0.07] pt-4">
            <span className="font-medium text-ink-50">
              {cheapest ? 'Total' : 'Total before shipping'}
              {rates.length > 1 && <span className="block text-[13px] font-normal text-ink-200">with {cheapest.name}</span>}
            </span>
            <span className="nums text-2xl font-semibold tracking-[-0.03em] text-ink-50">
              {formatMoney(subtotalCents + (freeShipping || !cheapest ? 0 : cheapest.amountCents))}
            </span>
          </p>
        )}
      </div>

      {error && (
        <p role="alert" className="rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm leading-relaxed text-red-200">
          {error}
        </p>
      )}

      {enabled ? (
        <>
          <button
            type="button"
            onClick={onCheckout}
            disabled={busy || (askZip && shipping.loading)}
            className="inline-flex h-14 w-full items-center justify-center gap-2.5 rounded-full bg-sage-300 px-6 text-base font-medium text-ink-950 transition-colors hover:bg-sage-200 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-60"
          >
            <LockSimpleIcon weight="fill" className="size-[18px]" aria-hidden="true" />
            {busy ? 'Opening secure payment…' : 'Continue to payment'}
          </button>
          <p className="-mt-1 text-center text-sm leading-relaxed text-ink-100">
            Next, on Stripe’s secure page: your email, phone, shipping address and card.
          </p>
          <ul className="grid gap-2 text-[13px] leading-relaxed text-ink-200">
            <li className="flex gap-2">
              <CheckCircleIcon weight="fill" className="mt-0.5 size-4 shrink-0 text-sage-300" aria-hidden="true" />
              APV never sees your card number.
            </li>
            <li className="flex gap-2">
              <CheckCircleIcon weight="fill" className="mt-0.5 size-4 shrink-0 text-sage-300" aria-hidden="true" />
              Shipping to United States addresses only.
            </li>
          </ul>
        </>
      ) : (
        <a
          href={whatsappHref(message)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-14 w-full items-center justify-center gap-2.5 rounded-full bg-sage-300 px-6 text-base font-medium text-ink-950 transition-colors hover:bg-sage-200"
        >
          <WhatsappLogoIcon weight="fill" className="size-5" aria-hidden="true" />
          Order on WhatsApp
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      )}
      <p className="text-[13px] leading-relaxed text-ink-200">
        By ordering you accept our{' '}
        <Link to="/legal?doc=terms&lang=en" className="text-ink-200 underline underline-offset-4 hover:text-sage-300">
          terms
        </Link>{' '}
        and{' '}
        <Link to="/legal?doc=returns&lang=en" className="text-ink-200 underline underline-offset-4 hover:text-sage-300">
          return and refund policy
        </Link>
        . Questions? {SITE.email}
      </p>
    </div>
  );
}
