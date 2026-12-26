import { useSyncExternalStore } from 'react';

/**
 * Shopping cart: { [productId]: quantity }, kept in this browser. Prices are never stored here; they always
 * come from the API, which prices the order again at checkout.
 */
const CART_KEY = 'apv_cart';
const LAST_ORDER_KEY = 'apv_cart_last_order';
const EMPTY = Object.freeze({});

let cart;
const listeners = new Set();

function read() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY) || '{}');
    const valid = Object.entries(saved).filter(([id, qty]) => /^[a-f0-9]{24}$/.test(id) && Number.isInteger(qty) && qty > 0);
    return valid.length ? Object.fromEntries(valid) : EMPTY;
  } catch {
    return EMPTY;
  }
}

function write(next) {
  cart = Object.keys(next).length ? next : EMPTY;
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch {
    /* storage unavailable (private mode): the cart lasts until reload */
  }
  listeners.forEach((notify) => notify());
}

const snapshot = () => (cart ??= read());

function subscribe(notify) {
  // Another tab changed the cart
  const onStorage = (event) => {
    if (event.key !== CART_KEY && event.key !== null) return;
    cart = read();
    notify();
  };
  listeners.add(notify);
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(notify);
    window.removeEventListener('storage', onStorage);
  };
}

export const useCart = () => useSyncExternalStore(subscribe, snapshot);

export function setQuantity(productId, qty) {
  const { [productId]: _previous, ...rest } = snapshot();
  write(qty > 0 ? { ...rest, [productId]: qty } : rest);
}

/** Forgets products that are no longer for sale. */
export function keepOnly(productIds) {
  const current = snapshot();
  const kept = Object.entries(current).filter(([id]) => productIds.includes(id));
  if (kept.length !== Object.keys(current).length) write(Object.fromEntries(kept));
}

/** Empties the cart once per paid order, so opening an old receipt never deletes a new cart. */
export function clearAfterOrder(orderNumber) {
  try {
    if (localStorage.getItem(LAST_ORDER_KEY) === orderNumber) return;
    localStorage.setItem(LAST_ORDER_KEY, orderNumber);
  } catch {
    /* storage unavailable */
  }
  write({});
}

/** Units of each NFC product in the cart lines: { card: 3, bracelet: 1 } */
export function unitsByType(lines) {
  const units = {};
  for (const { product, qty } of lines) {
    for (const item of product.contents) units[item.type] = (units[item.type] || 0) + item.qty * qty;
  }
  return units;
}

/** Whether one more of `product` still fits in an online order (the API limits the units of each NFC product). */
export const canAdd = (product, units, maxUnits) => product.contents.every(({ type, qty }) => (units[type] || 0) + qty <= maxUnits);
