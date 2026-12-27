import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowDownIcon, InfoIcon, WhatsappLogoIcon } from '@phosphor-icons/react';
import { api } from '../../lib/api';
import { formatMoney } from '../../lib/money';
import { setChatSuppressed } from '../assistant/chat';
import { cn } from '../lib/cn';
import { EASE_OUT_EXPO } from '../lib/motion';
import { whatsappHref } from '../lib/site';
import { CardDemo } from '../shop/CardDemo';
import { DemoTile } from '../shop/DemoTile';
import { OrderSummary } from '../shop/OrderSummary';
import { ProductCard } from '../shop/ProductCard';
import { ShopReviews } from '../shop/ShopReviews';
import { canAdd, keepOnly, unitsByType, useCart } from '../shop/cart';
import { demoTileIndex, isKit } from '../shop/grid';
import { useShippingQuote } from '../shop/shipping';
import { useReviews } from '../reviews/useReviews';
import { Aurora, Container, Eyebrow, Seo, SplitText } from '../ui/primitives';

const ORDER_MESSAGE = "Hi! I'd like to order APV NFC products.";

const rise = (delay) => ({
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, ease: EASE_OUT_EXPO, delay },
});

/** Loads the products and shipping options; `reload` asks again (e.g. when a price changed). */
function useCatalog() {
  const [state, setState] = useState({ status: 'loading', catalog: null });
  const load = useCallback((signal) => {
    api('/api/public/store', { auth: false, signal })
      .then((catalog) => {
        keepOnly(catalog.products.map((p) => p.id));
        setState({ status: 'ready', catalog });
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setState((s) => ({ status: s.catalog ? 'ready' : 'error', catalog: s.catalog }));
      });
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const retry = () => {
    setState({ status: 'loading', catalog: null });
    load();
  };
  return { ...state, reload: load, retry };
}

/** /shop — NFC products, paid with Stripe Checkout. */
export default function ShopPage() {
  const { status, catalog, reload, retry } = useCatalog();
  const cart = useCart();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const summaryRef = useRef(null);
  const zipRef = useRef(null);
  const [zipMissing, setZipMissing] = useState(false);
  const [summaryVisible, setSummaryVisible] = useState(true);
  const reviewsRef = useRef(null);
  const [reviewsOf, setReviewsOf] = useState(null); // product whose reviews are listed; null = all
  const reviews = useReviews({ product: reviewsOf?.id });

  const lines = useMemo(
    () => (catalog?.products || []).filter((p) => cart[p.id]).map((product) => ({ product, qty: cart[product.id] })),
    [catalog, cart],
  );
  const units = useMemo(() => unitsByType(lines), [lines]);
  const subtotalCents = lines.reduce((n, { product, qty }) => n + product.priceCents * qty, 0);
  const count = lines.reduce((n, { qty }) => n + qty, 0);
  const hasProducts = status === 'ready' && catalog.products.length > 0;
  const freeShipping = Boolean(catalog) && catalog.freeShippingCents !== null && subtotalCents >= catalog.freeShippingCents;
  const tileAt = hasProducts ? demoTileIndex(catalog.products) : -1;
  const tile = (
    <li className="hidden sm:block">
      <DemoTile />
    </li>
  );
  const askZip = Boolean(catalog?.enabled && catalog.zipShipping) && count > 0 && !freeShipping;
  const shipping = useShippingQuote(askZip);

  // Phones: a bar at the bottom leads to the order while the summary is off screen
  useEffect(() => {
    if (!hasProducts || !summaryRef.current) return undefined;
    const observer = new IntersectionObserver(([entry]) => setSummaryVisible(entry.isIntersecting), { rootMargin: '0px 0px -80px 0px' });
    observer.observe(summaryRef.current);
    return () => observer.disconnect();
  }, [hasProducts]);
  const showBar = hasProducts && count > 0 && !summaryVisible;
  useEffect(() => {
    setChatSuppressed('cart', showBar && window.matchMedia('(max-width: 63.99rem)').matches);
    return () => setChatSuppressed('cart', false);
  }, [showBar]);

  // Arriving at /shop#demo: the products load above it and push it down, so go to it again
  const navigate = useNavigate();
  useEffect(() => {
    const { hash, search } = window.location;
    if (status !== 'loading' && hash === '#demo' && window.scrollY > 0) navigate({ search, hash }, { replace: true });
  }, [status, navigate]);

  // Coming back from Stripe with the browser's back button restores this page as it was: unlock the button
  useEffect(() => {
    const onPageShow = (event) => event.persisted && setBusy(false);
    window.addEventListener('pageshow', onPageShow);
    return () => window.removeEventListener('pageshow', onPageShow);
  }, []);

  const checkout = async () => {
    if (askZip && !shipping.quote) {
      setZipMissing(true);
      if (shipping.error) shipping.refresh(); // it may have been a connection problem
      zipRef.current?.focus();
      return;
    }
    setBusy(true);
    setError('');
    try {
      const { url } = await api('/api/public/store/checkout', {
        method: 'POST',
        auth: false,
        body: {
          items: lines.map(({ product, qty }) => ({ productId: product.id, qty })),
          expectedSubtotalCents: subtotalCents,
          ...(askZip ? { zip: shipping.quote.zip, expectedShippingCents: shipping.quote.amountCents } : {}),
        },
      });
      window.location.assign(url);
    } catch (err) {
      setError(err.message);
      setBusy(false);
      if (err.status === 409) {
        // A price, a product or the shipping cost changed: show the current ones
        reload();
        shipping.refresh();
      }
    }
  };

  const showReviews = (product) => {
    setReviewsOf(product);
    reviewsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const goToSummary = () => summaryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <div className="relative isolate pb-28 pt-32 sm:pt-36 lg:pb-36">
      <Seo
        title="Shop NFC Cards, Bracelets & Kits | APV Business Solutions"
        description="Buy APV NFC cards, bracelets, stickers and keychains online. Programmed with your digital profile and shipped anywhere in the United States."
        path="/shop"
      />
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-[42rem] overflow-hidden [mask-image:linear-gradient(#000_40%,transparent)]">
        <Aurora variant="subtle" />
        <div className="absolute inset-0 bg-grid opacity-60" />
      </div>

      <Container>
        <header className="max-w-3xl">
          <motion.div {...rise(0.1)}>
            <Eyebrow>Shop</Eyebrow>
          </motion.div>
          <SplitText
            as="h1"
            immediate
            delay={0.15}
            text="Your profile, *one tap away.*"
            className="mt-5 text-[clamp(2.4rem,5vw,4.25rem)] font-semibold leading-[1] tracking-[-0.045em] text-ink-50"
          />
          <motion.p {...rise(0.35)} className="mt-5 max-w-[58ch] text-lg leading-relaxed text-ink-200">
            Pick your NFC products. We program them with your digital profile before shipping, and you get an email to activate your account and fill it in.{' '}
            <Link to="#demo" className="font-medium text-sage-300 underline decoration-sage-300/40 underline-offset-[5px] transition-colors hover:text-sage-200">
              Try the demo
            </Link>
          </motion.p>
        </header>

        {status === 'ready' && catalog.testMode && (
          <p role="status" className="mt-8 rounded-2xl border border-gold-400/30 bg-gold-400/10 px-5 py-3.5 text-[15px] text-ink-50">
            Test mode: payments are simulated and nothing is charged or shipped.
          </p>
        )}

        <div id="products" className="mt-10 sm:mt-12">
          {status === 'loading' && <ShopSkeleton />}
          {status === 'error' && (
            <ShopNotice title="We couldn't load the products" text="Check your connection and try again, or order with us on WhatsApp.">
              <button type="button" onClick={retry} className="inline-flex h-12 items-center rounded-full bg-sage-300 px-6 text-[15px] font-medium text-ink-950 transition-colors hover:bg-sage-200">
                Try again
              </button>
            </ShopNotice>
          )}
          {status === 'ready' && !hasProducts && (
            <ShopNotice title="The online shop is almost ready" text="In the meantime, tell us what you need on WhatsApp and we'll prepare your order." />
          )}
          {hasProducts && (
            <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-7 xl:col-span-8">
                <ul aria-label="Products" className="grid gap-5 sm:grid-cols-2">
                  {catalog.products.map((product, i) => (
                    <Fragment key={product.id}>
                      {i === tileAt && tile}
                      <li className={cn(isKit(product) && 'sm:col-span-2')}>
                        <ProductCard
                          product={product}
                          qty={cart[product.id] || 0}
                          canAddMore={canAdd(product, units, catalog.maxUnits)}
                          rating={reviews.products[product.id]}
                          onShowReviews={() => showReviews(product)}
                        />
                      </li>
                    </Fragment>
                  ))}
                  {tileAt === catalog.products.length && tile}
                </ul>
                <p className="mt-6 flex gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] px-5 py-4 text-[15px] leading-relaxed text-ink-200">
                  <InfoIcon weight="fill" className="mt-0.5 size-5 shrink-0 text-gold-400" aria-hidden="true" />
                  <span>
                    <strong className="font-medium text-ink-50">Everything in one order opens the same profile.</strong> Buying for several people? Place one order per
                    person, each with their own email, or{' '}
                    <a
                      href={whatsappHref("Hi! I'd like to order NFC cards for my team.")}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-sage-300 underline-offset-4 hover:underline"
                    >
                      ask us for a team order
                    </a>
                    .
                  </span>
                </p>
              </div>
              <section
                ref={summaryRef}
                aria-labelledby="order-title"
                className="surface scroll-mt-28 rounded-3xl p-5 sm:p-6 lg:sticky lg:top-28 lg:col-span-5 lg:max-h-[calc(100dvh-8rem)] lg:overflow-y-auto xl:col-span-4"
                data-lenis-prevent
              >
                <h2 id="order-title" className="mb-5 text-lg font-semibold tracking-[-0.02em] text-ink-50">
                  Your order
                </h2>
                <OrderSummary
                  catalog={catalog}
                  lines={lines}
                  units={units}
                  subtotalCents={subtotalCents}
                  shipping={shipping}
                  zipRef={zipRef}
                  zipMissing={zipMissing}
                  busy={busy}
                  error={error}
                  onCheckout={checkout}
                />
              </section>
            </div>
          )}
        </div>

        <CardDemo canOrder={hasProducts} />

        {hasProducts && <ShopReviews ref={reviewsRef} reviews={reviews} product={reviewsOf} onShowAll={() => setReviewsOf(null)} />}
      </Container>

      {showBar && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.08] bg-ink-900/90 px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl lg:hidden">
          <button
            type="button"
            onClick={goToSummary}
            className="flex h-13 w-full items-center justify-between gap-4 rounded-full bg-sage-300 px-6 font-medium text-ink-950 transition-colors hover:bg-sage-200"
          >
            <span className="inline-flex items-center gap-2">
              Review order <span className="nums rounded-full bg-ink-950/15 px-2 py-0.5 text-sm">{count}</span>
            </span>
            <span className="nums inline-flex items-center gap-2">
              {formatMoney(subtotalCents)} <ArrowDownIcon weight="bold" className="size-4" aria-hidden="true" />
            </span>
          </button>
        </div>
      )}
    </div>
  );
}

function ShopNotice({ title, text, children }) {
  return (
    <div className="surface rounded-3xl px-6 py-14 text-center">
      <h2 className="text-2xl font-semibold tracking-[-0.03em] text-ink-50">{title}</h2>
      <p className="mx-auto mt-3 max-w-[48ch] text-base leading-relaxed text-ink-200">{text}</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        {children}
        <a
          href={whatsappHref(ORDER_MESSAGE)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-12 items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-6 text-[15px] font-medium text-ink-50 transition-colors hover:border-white/20 hover:bg-white/[0.08]"
        >
          <WhatsappLogoIcon weight="fill" className="size-5 text-sage-300" aria-hidden="true" /> Order on WhatsApp
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </div>
    </div>
  );
}

function ShopSkeleton() {
  return (
    <div role="status" aria-label="Loading products" className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
      <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7 xl:col-span-8">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="surface overflow-hidden rounded-3xl">
            <div className="shimmer aspect-[3/2]" />
            <div className="p-6">
              <div className="shimmer h-5 w-32 rounded-full" />
              <div className="shimmer mt-4 h-4 w-full rounded-full" />
              <div className="shimmer mt-8 h-8 w-24 rounded-full" />
            </div>
          </div>
        ))}
      </div>
      <div className="surface hidden h-72 rounded-3xl lg:col-span-5 lg:block xl:col-span-4" />
    </div>
  );
}
