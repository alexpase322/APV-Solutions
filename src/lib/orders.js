import { formatMoney } from './money.js';

/** Order states as the admin sees them (API: APV-back → src/models/Order.js). */
export const ORDER_STATUS = {
  pending: { label: 'Checkout open', cls: 'border-white/10 bg-white/[0.04] text-ink-200' },
  processing: { label: 'Payment processing', cls: 'border-gold-400/30 bg-gold-400/10 text-gold-300' },
  paid: { label: 'To ship', cls: 'border-gold-400/30 bg-gold-400/10 text-gold-300' },
  shipped: { label: 'Shipped', cls: 'border-sage-300/30 bg-sage-300/10 text-sage-200' },
  refunded: { label: 'Refunded', cls: 'border-red-400/30 bg-red-500/10 text-red-300' },
  expired: { label: 'Abandoned', cls: 'border-white/10 bg-white/[0.04] text-ink-200' },
  failed: { label: 'Payment failed', cls: 'border-red-400/30 bg-red-500/10 text-red-300' },
};

export const ORDER_FILTERS = [
  { id: 'paid', label: 'To ship', empty: 'Nothing to ship right now.' },
  { id: 'shipped', label: 'Shipped', empty: 'No shipped orders yet.' },
  { id: 'processing', label: 'Processing', empty: 'No payments waiting for a bank.' },
  { id: 'refunded', label: 'Refunded', empty: 'No refunded orders.' },
  { id: 'unpaid', label: 'Not paid', empty: 'No abandoned checkouts in the last 30 days.' },
  { id: '', label: 'All', empty: 'No orders yet. They will appear here as soon as someone pays.' },
];

/** The tracking link in the email is only built for these carriers; "Other" shows just the number. */
export const CARRIERS = ['USPS', 'UPS', 'FedEx', 'DHL', 'Other'];

export const addressLines = (a) =>
  [a.name, a.line1, a.line2, [a.city, [a.state, a.postalCode].filter(Boolean).join(' ')].filter(Boolean).join(', '), a.country === 'US' ? '' : a.country].filter(Boolean);

export const stripePaymentUrl = (order) =>
  order.stripe?.paymentIntentId ? `https://dashboard.stripe.com/${order.livemode ? '' : 'test/'}payments/${order.stripe.paymentIntentId}` : null;

/** The customer got a shipping price for one ZIP code and then typed an address in another USPS zone. */
export const shippingCheckText = ({ quotedZip, actualZip, differenceCents }) =>
  `Shipping was charged for ZIP code ${quotedZip}, but this address is in ${actualZip}. Your label costs about ${formatMoney(Math.abs(differenceCents))} ${differenceCents > 0 ? 'more' : 'less'} than what they paid.`;
