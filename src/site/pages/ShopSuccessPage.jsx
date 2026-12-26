import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircleIcon, ClockIcon, EnvelopeSimpleIcon, PackageIcon, WarningCircleIcon } from '@phosphor-icons/react';
import useNoIndex from '../../hooks/useNoIndex';
import { api } from '../../lib/api';
import { formatMoney } from '../../lib/money';
import { APP_LINKS, SHOP_PATH, SITE, whatsappHref } from '../lib/site';
import { clearAfterOrder } from '../shop/cart';
import { Button } from '../ui/Button';
import { Aurora, Container } from '../ui/primitives';

const POLL_MS = 3000;
const MAX_CHECKS = 20;

const PAID = ['paid', 'shipped', 'refunded'];
const isSettled = (order) => (PAID.includes(order.status) ? !['pending', 'working'].includes(order.account) : order.status !== 'pending');

/** Reads the order, asking again while the payment is being confirmed (up to a minute). */
function useOrder(sessionId) {
  const [state, setState] = useState({ status: sessionId ? 'loading' : 'missing', order: null });

  useEffect(() => {
    if (!sessionId) return undefined;
    const controller = new AbortController();
    let timer;
    let checks = 0;
    const check = async () => {
      checks += 1;
      let next;
      try {
        const { order } = await api(`/api/public/store/orders/${encodeURIComponent(sessionId)}`, { auth: false, signal: controller.signal });
        if (PAID.includes(order.status) || order.status === 'processing') clearAfterOrder(order.number);
        next = { status: 'ready', order };
        setState(next);
        if (isSettled(order)) return;
      } catch (err) {
        if (err.name === 'AbortError') return;
        if (err.status === 404) return setState({ status: 'missing', order: null });
        if (checks >= MAX_CHECKS) return setState((s) => (s.order ? s : { status: 'error', order: null }));
      }
      if (checks < MAX_CHECKS) timer = window.setTimeout(check, POLL_MS);
    };
    check();
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [sessionId]);

  return state;
}

/** What to tell the customer for each state of the order. */
function messageFor(order) {
  if (order.status === 'refunded') {
    return { tone: 'ok', icon: CheckCircleIcon, title: 'This order was refunded', text: 'The money goes back to the payment method you used. Banks usually take a few business days to show it.' };
  }
  if (PAID.includes(order.status)) {
    return { tone: 'ok', icon: CheckCircleIcon, title: 'Thank you, your order is confirmed', text: `We sent the confirmation to ${order.email}.` };
  }
  if (order.status === 'processing') {
    return {
      tone: 'wait',
      icon: ClockIcon,
      title: 'Your bank is processing the payment',
      text: `This payment method can take a few days. We'll email ${order.email || 'you'} as soon as it clears and then prepare your order.`,
    };
  }
  if (order.status === 'failed') {
    return { tone: 'bad', icon: WarningCircleIcon, title: 'The payment did not go through', text: 'Your bank rejected it and nothing will ship. You can place the order again with another payment method.' };
  }
  if (order.status === 'expired') {
    return { tone: 'bad', icon: WarningCircleIcon, title: 'This payment link has expired', text: 'Nothing was charged. Your products are still in the shop whenever you want them.' };
  }
  return {
    tone: 'wait',
    icon: ClockIcon,
    title: 'Confirming your payment…',
    text: "This usually takes a few seconds. If you already paid, please don't pay again: we'll email you when it's confirmed.",
  };
}

const TONES = { ok: 'text-sage-300', wait: 'text-gold-400', bad: 'text-red-300' };

function NextSteps({ order }) {
  const profile = {
    created: { title: 'Activate your account', text: `Look for our activation email at ${order.email} (check spam too). There you create your password and fill in your profile.` },
    linked: { title: 'Your profile is ready', text: 'These products open the profile you already have with this email. You can edit it anytime from your dashboard.' },
    review: { title: 'We will set up your profile', text: `Our team will write to ${order.email} to finish your digital profile.` },
  }[order.account];
  const steps = [
    profile && { icon: EnvelopeSimpleIcon, ...profile },
    { icon: PackageIcon, title: 'We program and ship your order', text: "You'll get another email when it's on the way." },
  ].filter(Boolean);

  return (
    <ol className="mt-8 grid gap-5 border-t border-white/[0.07] pt-8">
      {steps.map((step) => (
        <li key={step.title} className="flex gap-4">
          <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-2xl border border-sage-300/20 bg-sage-300/[0.08] text-sage-300">
            <step.icon className="size-5" />
          </span>
          <div>
            <h2 className="font-medium text-ink-50">{step.title}</h2>
            <p className="mt-1 text-[15px] leading-relaxed text-ink-200">{step.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function Receipt({ order }) {
  const row = 'flex justify-between gap-4';
  return (
    <div className="mt-8 grid gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5 text-[15px]">
      <p className={row}>
        <span className="text-ink-200">Order</span>
        <span className="font-mono text-ink-50">{order.number}</span>
      </p>
      {order.items.map((item) => (
        <p key={item.name} className={row}>
          <span className="text-ink-200">
            {item.qty} × {item.name}
          </span>
          <span className="nums text-ink-50">{formatMoney(item.unitCents * item.qty)}</span>
        </p>
      ))}
      <p className={row}>
        <span className="text-ink-200">Shipping</span>
        <span className="nums text-ink-50">{order.shippingCents ? formatMoney(order.shippingCents) : 'Free'}</span>
      </p>
      {order.taxCents > 0 && (
        <p className={row}>
          <span className="text-ink-200">Tax</span>
          <span className="nums text-ink-50">{formatMoney(order.taxCents)}</span>
        </p>
      )}
      <p className={`${row} border-t border-white/[0.07] pt-3 font-medium text-ink-50`}>
        <span>Total</span>
        <span className="nums">{formatMoney(order.totalCents)}</span>
      </p>
    </div>
  );
}

/** /shop/success — where Stripe sends the customer after paying. */
export default function ShopSuccessPage() {
  useNoIndex('Your order | APV Business Solutions');
  const [params] = useSearchParams();
  const { status, order } = useOrder(params.get('session_id'));

  let view;
  if (status === 'loading') view = { tone: 'wait', icon: ClockIcon, title: 'Loading your order…', text: '' };
  else if (status === 'missing') view = { tone: 'bad', icon: WarningCircleIcon, title: "We can't find this order", text: `Check the link, or write to ${SITE.email} with the email you used to pay.` };
  else if (status === 'error') {
    view = { tone: 'wait', icon: ClockIcon, title: "We can't reach the server right now", text: "If you paid, your order is safe: you'll get the confirmation by email. You can also reload this page in a moment." };
  } else view = messageFor(order);

  const paid = order && PAID.includes(order.status);
  const Icon = view.icon;

  return (
    <div className="relative isolate pb-28 pt-32 sm:pt-40">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-[40rem] overflow-hidden [mask-image:linear-gradient(#000_40%,transparent)]">
        <Aurora variant="subtle" />
      </div>
      <Container>
        <div className="surface mx-auto max-w-2xl rounded-3xl p-6 sm:p-10">
          {order?.testMode && (
            <p className="mb-6 rounded-xl border border-gold-400/30 bg-gold-400/10 px-4 py-2.5 text-sm text-ink-50">Test order: nothing was charged and nothing will ship.</p>
          )}
          <div role="status">
            <Icon weight="fill" className={`size-11 ${TONES[view.tone]}`} aria-hidden="true" />
            <h1 className="mt-5 text-[clamp(1.75rem,4vw,2.5rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-ink-50">{view.title}</h1>
            {view.text && <p className="mt-4 text-base leading-relaxed text-ink-200">{view.text}</p>}
          </div>
          {(paid || order?.status === 'processing') && <Receipt order={order} />}
          {paid && order.status !== 'refunded' && <NextSteps order={order} />}
          <div className="mt-9 flex flex-wrap gap-3">
            {paid && order.account === 'linked' ? (
              <Button to={APP_LINKS.login}>Go to my profile</Button>
            ) : (
              <Button to={SHOP_PATH} variant={paid ? 'secondary' : 'primary'}>
                Back to the shop
              </Button>
            )}
            <Button href={whatsappHref(`Hi! I have a question about my order${order ? ` ${order.number}` : ''}.`)} variant="secondary">
              Contact us
              <span className="sr-only">{' on WhatsApp (opens in a new tab)'}</span>
            </Button>
          </div>
        </div>
      </Container>
    </div>
  );
}
