const USD = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

/** Amounts are always whole cents, like in Stripe and the API. 2900 → "$29.00" */
export const formatMoney = (cents) => USD.format((cents || 0) / 100);

/**
 * Amount typed by a person → cents, or null when it isn't clear. A comma works as the decimal mark too:
 * "29", "29.90" and "29,90" are what they look like, and "1,029.90" has a thousands separator.
 */
export function parseMoney(text) {
  let clean = String(text).replace(/[$ ]/g, '');
  if (/^[0-9]{1,3}(,[0-9]{3})+([.][0-9]{1,2})?$/.test(clean)) clean = clean.replaceAll(',', '');
  if (!/^[0-9]{1,6}([.,][0-9]{1,2})?$/.test(clean)) return null;
  return Math.round(Number(clean.replace(',', '.')) * 100);
}

/** Cents → text for an input: 2900 → "29.00", null → "" */
export const moneyInput = (cents) => (cents === null || cents === undefined ? '' : (cents / 100).toFixed(2));

/** "3–5 business days" from a shipping rate ('' when it has no estimate). */
export function deliveryLabel({ minDays, maxDays }) {
  if (!minDays && !maxDays) return '';
  if (minDays && maxDays && minDays !== maxDays) return `${minDays}–${maxDays} business days`;
  const days = maxDays || minDays;
  const unit = days === 1 ? 'business day' : 'business days';
  return maxDays ? `${minDays === maxDays ? '' : 'Up to '}${days} ${unit}` : `From ${days} ${unit}`;
}
