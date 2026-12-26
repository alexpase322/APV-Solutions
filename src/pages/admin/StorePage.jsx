import React, { useCallback, useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, CheckCircle2, Circle, ExternalLink, Loader2, Minus, Pencil, Plus, Save, Trash2 } from 'lucide-react';
import AppHeader from '../../components/nfc/AppHeader';
import ImagePicker from '../../components/nfc/ImagePicker';
import { ActionButton, Alert, Field, ProductBadge, Section, inputClass } from '../../components/nfc/ui';
import AdminNav from './AdminNav';
import { api, uploadImage } from '../../lib/api';
import { deliveryLabel, formatMoney, moneyInput, parseMoney } from '../../lib/money';
import { PRODUCTS } from '../../lib/products';
import { USPS_PRICE_LIST, USPS_ZONES } from '../../lib/usps';
import { ProductArt } from '../../site/shop/ProductArt';
import useNoIndex from '../../hooks/useNoIndex';

const primaryButton =
  'inline-flex items-center gap-2 rounded-full bg-sage-300 px-5 py-2.5 text-sm font-semibold text-ink-950 transition-colors hover:bg-sage-200 disabled:opacity-60';
const MAX_RATES = 4;
const hasShipping = (settings) => settings.shippingMode === 'zip' || settings.shippingRates.length > 0;

/** What is still missing before the shop can take payments. */
const Checklist = ({ store }) => {
  const { payments, settings, products, ordersEmail } = store;
  const published = products.filter((p) => p.active).length;
  const steps = [
    {
      done: payments.enabled,
      title: payments.enabled ? `Stripe connected${payments.testMode ? ' in test mode' : ''}` : 'Connect Stripe',
      text: payments.enabled ? (payments.testMode ? 'Payments are simulated. Switch to the live keys to charge for real.' : '') : payments.problem,
    },
    {
      done: hasShipping(settings),
      title: settings.shippingMode === 'zip' ? 'Shipping by ZIP code' : 'Shipping options',
      text: hasShipping(settings) ? '' : 'Choose how you charge it below. Without it the shop only takes orders by WhatsApp.',
    },
    {
      done: published > 0,
      title: published ? `${published} ${published === 1 ? 'product' : 'products'} on sale` : 'Publish your products',
      text: published ? '' : 'Set a price and turn on “Show in the shop”.',
    },
    { done: Boolean(ordersEmail), title: 'New order emails', text: ordersEmail ? `Sent to ${ordersEmail}` : 'Add ORDERS_EMAIL to the server to be notified of each sale.' },
  ];
  const ready = steps.slice(0, 3).every((s) => s.done);

  return (
    <Section
      title={ready ? (payments.testMode ? 'The shop is open in test mode' : 'The shop is open') : 'Before you can sell'}
      action={
        <a
          href="/shop"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex flex-shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-2 text-sm font-semibold text-ink-50 transition-colors hover:border-white/25 hover:bg-white/[0.07]"
        >
          <ExternalLink size={15} aria-hidden="true" /> View shop
        </a>
      }
    >
      <ul className="grid gap-4 sm:grid-cols-2">
        {steps.map((s) => (
          <li key={s.title} className="flex gap-3">
            {s.done ? (
              <CheckCircle2 size={20} className="mt-0.5 flex-shrink-0 text-sage-300" aria-label="Done" />
            ) : (
              <Circle size={20} className="mt-0.5 flex-shrink-0 text-gold-400" aria-label="Pending" />
            )}
            <div className="min-w-0">
              <p className="font-medium text-ink-50">{s.title}</p>
              {s.text && <p className="mt-0.5 break-words text-sm text-ink-200">{s.text}</p>}
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
};

const NEW_PRODUCT = { name: '', description: '', priceCents: null, imageUrl: '', contents: [{ type: 'card', qty: 1 }], active: false };

const ProductForm = ({ product, position, uploads, onSaved, onCancel }) => {
  const [form, setForm] = useState(() => ({ ...product, price: moneyInput(product.priceCents) }));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const unitsOf = (type) => form.contents.find((c) => c.type === type)?.qty || 0;
  const setUnits = (type, qty) =>
    set(
      'contents',
      PRODUCTS.map((p) => ({ type: p.id, qty: p.id === type ? qty : unitsOf(p.id) })).filter((c) => c.qty > 0)
    );

  const submit = async (e) => {
    e.preventDefault();
    const priceCents = form.price.trim() ? parseMoney(form.price) : null;
    if (form.price.trim() && priceCents === null) return setError('Write the price like 29 or 29.90.');
    if (form.active && priceCents === null) return setError('Set a price before showing it in the shop.');
    if (!form.contents.length) return setError('Choose what is included.');
    setBusy(true);
    setError('');
    try {
      const body = {
        name: form.name,
        description: form.description,
        priceCents,
        imageUrl: form.imageUrl,
        contents: form.contents,
        active: form.active,
        position,
      };
      await api(product.id ? `/api/admin/store/products/${product.id}` : '/api/admin/store/products', { method: product.id ? 'PUT' : 'POST', body });
      onSaved(`${form.name} saved.`);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  const id = product.id || 'new';
  return (
    <form onSubmit={submit} className="space-y-5 rounded-2xl border border-sage-300/30 bg-white/[0.02] p-4 sm:p-5">
      <Alert>{error}</Alert>
      <div className="grid gap-4 sm:grid-cols-[1fr_10rem]">
        <Field id={`name-${id}`} label="Name">
          <input id={`name-${id}`} className={inputClass} value={form.name} onChange={(e) => set('name', e.target.value)} maxLength={80} required />
        </Field>
        <Field id={`price-${id}`} label="Price (USD)">
          <input
            id={`price-${id}`}
            className={`${inputClass} nums`}
            inputMode="decimal"
            autoComplete="off"
            value={form.price}
            onChange={(e) => set('price', e.target.value)}
            placeholder="0.00"
          />
        </Field>
      </div>
      <Field id={`description-${id}`} label="Description">
        <textarea
          id={`description-${id}`}
          rows={3}
          className={inputClass}
          value={form.description}
          onChange={(e) => set('description', e.target.value)}
          maxLength={500}
        />
      </Field>
      <fieldset>
        <legend className="mb-1 block text-sm font-medium text-ink-100">What the customer receives</legend>
        <p className="mb-2 text-xs text-ink-200">Put several products together to make a kit. You will see these units in each order.</p>
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
          {PRODUCTS.map((p) => {
            const n = unitsOf(p.id);
            return (
              <div key={p.id} className={`rounded-2xl border p-3 transition-colors ${n ? 'border-sage-300/50 bg-sage-300/[0.08]' : 'border-white/10 bg-white/[0.02]'}`}>
                <p className="flex items-center gap-2 text-sm font-semibold text-ink-50">
                  <p.icon size={18} aria-hidden="true" className={n ? 'text-sage-300' : 'text-ink-200'} /> {p.short}
                </p>
                <div className="mt-2 flex items-center justify-between rounded-full border border-white/10 p-0.5">
                  <button type="button" onClick={() => setUnits(p.id, n - 1)} disabled={n === 0} aria-label={`One less ${p.short}`} className="grid size-8 place-items-center rounded-full text-ink-50 hover:bg-white/[0.08] disabled:opacity-35">
                    <Minus size={14} aria-hidden="true" />
                  </button>
                  <span className="nums text-sm font-semibold text-ink-50">{n}</span>
                  <button type="button" onClick={() => setUnits(p.id, n + 1)} disabled={n >= 20} aria-label={`One more ${p.short}`} className="grid size-8 place-items-center rounded-full text-ink-50 hover:bg-white/[0.08] disabled:opacity-35">
                    <Plus size={14} aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </fieldset>
      {uploads ? (
        <ImagePicker
          label="Photo"
          value={form.imageUrl}
          onUpload={async (file) => set('imageUrl', (await uploadImage('/api/admin/store/upload', file, 'product')).url)}
          onClear={() => set('imageUrl', '')}
          hint="Horizontal photos look best. JPG, PNG or WEBP, max 5 MB. Without a photo the shop shows an illustration."
        />
      ) : (
        <Field id={`image-${id}`} label="Photo link" hint="Uploads need CLOUDINARY_URL on the server. Without a photo the shop shows an illustration.">
          <input id={`image-${id}`} className={inputClass} value={form.imageUrl} onChange={(e) => set('imageUrl', e.target.value)} maxLength={500} placeholder="https://…" />
        </Field>
      )}
      <label className="flex items-center gap-2.5 text-sm font-medium text-ink-50">
        <input type="checkbox" className="size-4 accent-sage-300" checked={form.active} onChange={(e) => set('active', e.target.checked)} />
        Show in the shop
      </label>
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={busy} className={primaryButton}>
          {busy ? <Loader2 size={15} className="animate-spin" aria-hidden="true" /> : <Save size={15} aria-hidden="true" />} Save product
        </button>
        <button type="button" onClick={onCancel} className="rounded-full px-4 py-2.5 text-sm font-semibold text-ink-200 hover:text-ink-50">
          Cancel
        </button>
      </div>
    </form>
  );
};

const ProductRow = ({ product, first, last, busy, onEdit, onMove, onDelete }) => (
  <div className="flex flex-col gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3 sm:flex-row sm:items-center">
    <div className="flex min-w-0 flex-1 items-center gap-4">
      <div className="h-16 w-24 flex-shrink-0 overflow-hidden rounded-xl border border-white/[0.07] bg-ink-850">
        {product.imageUrl ? <img src={product.imageUrl} alt="" className="h-full w-full object-cover" /> : <ProductArt contents={product.contents} className="p-1.5" />}
      </div>
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-ink-50">{product.name}</span>
          <span
            className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
              product.active ? 'border-sage-300/30 bg-sage-300/10 text-sage-200' : 'border-white/10 bg-white/[0.04] text-ink-200'
            }`}
          >
            {product.active ? 'On sale' : 'Hidden'}
          </span>
        </p>
        <p className="nums mt-0.5 text-sm text-ink-100">{product.priceCents === null ? 'No price yet' : formatMoney(product.priceCents)}</p>
        <div className="mt-1.5 flex flex-wrap gap-1 text-xs">
          {product.contents.map((c) => (
            <ProductBadge key={c.type} type={c.type} qty={c.qty} />
          ))}
        </div>
      </div>
    </div>
    <div className="flex flex-shrink-0 flex-wrap items-center gap-1.5">
      <button type="button" onClick={() => onMove(-1)} disabled={first || busy} aria-label={`Move ${product.name} up`} className="grid size-9 place-items-center rounded-full border border-white/10 text-ink-100 hover:border-white/25 disabled:opacity-30">
        <ArrowUp size={15} aria-hidden="true" />
      </button>
      <button type="button" onClick={() => onMove(1)} disabled={last || busy} aria-label={`Move ${product.name} down`} className="grid size-9 place-items-center rounded-full border border-white/10 text-ink-100 hover:border-white/25 disabled:opacity-30">
        <ArrowDown size={15} aria-hidden="true" />
      </button>
      <ActionButton icon={Pencil} disabled={busy} onClick={onEdit}>
        Edit
      </ActionButton>
      <button type="button" onClick={onDelete} disabled={busy} aria-label={`Delete ${product.name}`} className="grid size-9 place-items-center rounded-full text-ink-200 hover:bg-red-500/10 hover:text-red-300 disabled:opacity-30">
        <Trash2 size={16} aria-hidden="true" />
      </button>
    </div>
  </div>
);

const ProductsSection = ({ store, reload }) => {
  const [editing, setEditing] = useState(null); // product id, 'new' or null
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { products, uploads } = store;

  const run = async (action) => {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await action();
      await reload();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const move = (index, delta) =>
    run(async () => {
      const next = [...products];
      const [moved] = next.splice(index, 1);
      next.splice(index + delta, 0, moved);
      for (const [position, p] of next.entries()) {
        if (p.position !== position) await api(`/api/admin/store/products/${p.id}`, { method: 'PUT', body: { ...p, position } });
      }
    });

  const remove = (p) => {
    if (!window.confirm(`Delete ${p.name}? Past orders are kept. To stop selling it for a while, hide it instead.`)) return;
    run(() => api(`/api/admin/store/products/${p.id}`, { method: 'DELETE' }));
  };

  const saved = async (message) => {
    setEditing(null);
    setNotice(message);
    await reload();
  };

  return (
    <Section
      title="Products"
      description="Prices are in US dollars, without shipping."
      action={
        editing !== 'new' && (
          <ActionButton icon={Plus} onClick={() => setEditing('new')}>
            New product
          </ActionButton>
        )
      }
    >
      <Alert>{error}</Alert>
      <Alert kind="success">{notice}</Alert>
      {editing === 'new' && <ProductForm product={NEW_PRODUCT} position={products.length} uploads={uploads} onSaved={saved} onCancel={() => setEditing(null)} />}
      {products.length === 0 && editing !== 'new' && <p className="text-sm text-ink-200">There are no products. Create the first one.</p>}
      {products.map((p, i) =>
        editing === p.id ? (
          <ProductForm key={p.id} product={p} position={p.position} uploads={uploads} onSaved={saved} onCancel={() => setEditing(null)} />
        ) : (
          <ProductRow key={p.id} product={p} first={i === 0} last={i === products.length - 1} busy={busy} onEdit={() => setEditing(p.id)} onMove={(delta) => move(i, delta)} onDelete={() => remove(p)} />
        )
      )}
    </Section>
  );
};

let rateKey = 0;
const rateToForm = (r) => ({ key: (rateKey += 1), name: r.name, amount: moneyInput(r.amountCents), minDays: r.minDays ?? '', maxDays: r.maxDays ?? '' });

const SHIPPING_MODES = [
  { id: 'zip', title: 'USPS price by ZIP code', text: 'The customer types their ZIP code in the cart and pays what the label costs you.' },
  { id: 'flat', title: 'Fixed price', text: 'The same options and prices for the whole country.' },
];

/** One price per USPS zone: what an online label costs from Tampa. */
const ZonePrices = ({ form, onChange }) => {
  const small = `${inputClass} nums px-3`;
  const setPrice = (i, value) => onChange({ ...form, prices: form.prices.map((p, x) => (x === i ? value : p)) });
  return (
    <div className="space-y-4 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-[1fr_6rem_6rem]">
        <div className="col-span-2 sm:col-span-1">
          <Field id="zip-name" label="Name">
            <input id="zip-name" className={inputClass} value={form.name} onChange={(e) => onChange({ ...form, name: e.target.value })} maxLength={60} required />
          </Field>
        </div>
        <Field id="zip-min" label="Min. days">
          <input id="zip-min" className={small} type="number" min={1} max={90} value={form.minDays} onChange={(e) => onChange({ ...form, minDays: e.target.value })} />
        </Field>
        <Field id="zip-max" label="Max. days">
          <input id="zip-max" className={small} type="number" min={1} max={90} value={form.maxDays} onChange={(e) => onChange({ ...form, maxDays: e.target.value })} />
        </Field>
      </div>
      <ul className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
        {USPS_ZONES.map(({ zone, places }, i) => (
          <li key={zone} className="flex items-center justify-between gap-3">
            <label htmlFor={`zone-${zone}`} className="min-w-0 text-sm">
              <span className="block font-medium text-ink-50">Zone {zone}</span>
              <span className="block text-xs text-ink-200">{places}</span>
            </label>
            <div className="relative w-28 flex-shrink-0">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-300" aria-hidden="true">
                $
              </span>
              <input id={`zone-${zone}`} className={`${small} pl-7`} inputMode="decimal" value={form.prices[i]} onChange={(e) => setPrice(i, e.target.value)} required />
            </div>
          </li>
        ))}
      </ul>
      <p className="text-xs leading-relaxed text-ink-200">
        Zones are counted from Tampa (ZIP codes 336). These are the prices of a label bought online for a package under 1 lb. USPS changes them a few times a year: update them from the{' '}
        <a href={USPS_PRICE_LIST} target="_blank" rel="noopener noreferrer" className="font-medium text-sage-300 underline-offset-4 hover:underline">
          official price list
        </a>{' '}
        (USPS Ground Advantage, Commercial, row “15.999 oz”).
      </p>
    </div>
  );
};

const ShippingSection = ({ store, reload }) => {
  const { settings } = store;
  const [mode, setMode] = useState(settings.shippingMode);
  const [zip, setZip] = useState(() => ({
    name: settings.zipRate.name,
    minDays: settings.zipRate.minDays ?? '',
    maxDays: settings.zipRate.maxDays ?? '',
    prices: settings.zipRate.pricesCents.map(moneyInput),
  }));
  const [freeOn, setFreeOn] = useState(settings.freeShippingCents !== null);
  const [freeFrom, setFreeFrom] = useState(moneyInput(settings.freeShippingCents ?? 5000));
  const [rates, setRates] = useState(() => settings.shippingRates.map(rateToForm));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  const setRate = (key, field, value) => setRates((list) => list.map((r) => (r.key === key ? { ...r, [field]: value } : r)));

  const submit = async (e) => {
    e.preventDefault();
    setSaved(false);
    const freeShippingCents = freeOn ? parseMoney(freeFrom) : null;
    if (freeOn && freeShippingCents === null) return setError('Write the free shipping amount like 50 or 49.99.');
    // Only the chosen way of charging is edited; the other one stays as it was saved
    let { shippingRates, zipRate } = settings;
    if (mode === 'zip') {
      const pricesCents = zip.prices.map(parseMoney);
      const wrong = pricesCents.findIndex((p) => !p);
      if (wrong >= 0) return setError(`Write the price of zone ${wrong + 1} like 8.24.`);
      zipRate = { name: zip.name, minDays: Number(zip.minDays) || null, maxDays: Number(zip.maxDays) || null, pricesCents };
    } else {
      shippingRates = [];
      for (const r of rates) {
        const amountCents = parseMoney(r.amount);
        if (amountCents === null) return setError(`Write the price of “${r.name || 'the shipping option'}” like 5.99.`);
        shippingRates.push({ name: r.name, amountCents, minDays: Number(r.minDays) || null, maxDays: Number(r.maxDays) || null });
      }
    }
    setBusy(true);
    setError('');
    try {
      await api('/api/admin/store/settings', { method: 'PUT', body: { freeShippingCents, shippingMode: mode, shippingRates, zipRate } });
      await reload();
      setSaved(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const small = `${inputClass} nums px-3`;
  const opensShop =
    store.payments.enabled && store.products.some((p) => p.active) && !hasShipping(settings) && hasShipping({ shippingMode: mode, shippingRates: rates });
  return (
    <Section title="Shipping" description="United States addresses only.">
      <form onSubmit={submit} className="space-y-5">
        <fieldset className="grid gap-3 sm:grid-cols-2">
          <legend className="sr-only">How shipping is charged</legend>
          {SHIPPING_MODES.map((m) => (
            <label
              key={m.id}
              className={`flex cursor-pointer gap-3 rounded-2xl border p-4 transition-colors ${mode === m.id ? 'border-sage-300/50 bg-sage-300/[0.06]' : 'border-white/[0.07] bg-white/[0.02] hover:border-white/20'}`}
            >
              <input type="radio" name="shipping-mode" value={m.id} checked={mode === m.id} onChange={() => setMode(m.id)} className="mt-1 size-4 flex-shrink-0 accent-sage-300" />
              <span>
                <span className="block text-sm font-medium text-ink-50">{m.title}</span>
                <span className="mt-0.5 block text-xs leading-relaxed text-ink-200">{m.text}</span>
              </span>
            </label>
          ))}
        </fieldset>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2.5 text-sm font-medium text-ink-50">
            <input type="checkbox" className="size-4 accent-sage-300" checked={freeOn} onChange={(e) => setFreeOn(e.target.checked)} />
            Free shipping from
          </label>
          <div className="relative w-32">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-300" aria-hidden="true">
              $
            </span>
            <input aria-label="Free shipping from (USD)" inputMode="decimal" className={`${small} pl-7`} value={freeFrom} onChange={(e) => setFreeFrom(e.target.value)} disabled={!freeOn} />
          </div>
          <p className="basis-full text-xs text-ink-200">
            {mode === 'zip' ? 'From that amount the customer pays no shipping and you pay the label.' : 'From that amount the cheapest option costs $0. The others stay available as a paid upgrade.'}
          </p>
        </div>

        {mode === 'zip' && <ZonePrices form={zip} onChange={setZip} />}

        <div className={mode === 'flat' ? 'space-y-3' : 'hidden'}>
          {rates.length === 0 && <p className="text-sm text-ink-200">No shipping options yet. Add the flat rate you charge for small orders.</p>}
          {rates.map((r) => (
            <div key={r.key} className="grid grid-cols-2 gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4 sm:grid-cols-[1fr_7rem_6rem_6rem_auto] sm:items-end">
              <div className="col-span-2 sm:col-span-1">
                <Field id={`rate-name-${r.key}`} label="Name">
                  <input id={`rate-name-${r.key}`} className={inputClass} value={r.name} onChange={(e) => setRate(r.key, 'name', e.target.value)} maxLength={60} placeholder="Standard shipping" required />
                </Field>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <Field id={`rate-amount-${r.key}`} label="Price (USD)">
                  <input id={`rate-amount-${r.key}`} className={small} inputMode="decimal" value={r.amount} onChange={(e) => setRate(r.key, 'amount', e.target.value)} placeholder="0.00" required />
                </Field>
              </div>
              <Field id={`rate-min-${r.key}`} label="Min. days">
                <input id={`rate-min-${r.key}`} className={small} type="number" min={1} max={90} value={r.minDays} onChange={(e) => setRate(r.key, 'minDays', e.target.value)} />
              </Field>
              <Field id={`rate-max-${r.key}`} label="Max. days">
                <input id={`rate-max-${r.key}`} className={small} type="number" min={1} max={90} value={r.maxDays} onChange={(e) => setRate(r.key, 'maxDays', e.target.value)} />
              </Field>
              <button
                type="button"
                onClick={() => setRates((list) => list.filter((x) => x.key !== r.key))}
                aria-label={`Delete ${r.name || 'shipping option'}`}
                className="col-span-2 grid h-10 place-items-center justify-self-end rounded-full px-3 text-ink-200 hover:bg-red-500/10 hover:text-red-300 sm:col-span-1"
              >
                <Trash2 size={16} aria-hidden="true" />
              </button>
              {(r.minDays || r.maxDays) && (
                <p className="col-span-full text-xs text-ink-200">The customer sees “{deliveryLabel({ minDays: Number(r.minDays) || null, maxDays: Number(r.maxDays) || null })}”.</p>
              )}
            </div>
          ))}
        </div>

        <Alert>{error}</Alert>
        {saved && <Alert kind="success">Shipping saved.</Alert>}
        {opensShop && (
          <Alert kind="info">
            Saving this opens the shop: customers will be able to pay online{store.payments.testMode ? ' in test mode' : ' with real cards'}.
          </Alert>
        )}
        <div className="flex flex-wrap gap-2">
          <button type="submit" disabled={busy} className={primaryButton}>
            {busy ? <Loader2 size={15} className="animate-spin" aria-hidden="true" /> : <Save size={15} aria-hidden="true" />} Save shipping
          </button>
          {mode === 'flat' && rates.length < MAX_RATES && (
            <ActionButton icon={Plus} onClick={() => setRates((list) => [...list, rateToForm({ name: '', amountCents: null })])}>
              Add option
            </ActionButton>
          )}
        </div>
      </form>
    </Section>
  );
};

const StorePage = () => {
  useNoIndex('Online store · Admin');
  const [state, setState] = useState({ status: 'loading', store: null, error: '' });

  const reload = useCallback(async (signal) => {
    try {
      const store = await api('/api/admin/store', { signal });
      setState({ status: 'ready', store, error: '' });
    } catch (err) {
      if (err.name !== 'AbortError') setState((s) => ({ status: s.store ? 'ready' : 'error', store: s.store, error: err.message }));
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    reload(controller.signal);
    return () => controller.abort();
  }, [reload]);

  return (
    <div className="min-h-screen bg-ink-900">
      <AppHeader subtitle="SUPER ADMIN · STORE" />
      <main className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <AdminNav />
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em] text-ink-50 sm:text-3xl">Online store</h1>
          <p className="mt-1 text-ink-100">What you sell on the website, at what price and with what shipping.</p>
        </div>
        <Alert>{state.error}</Alert>
        {state.status === 'loading' && (
          <div className="flex justify-center py-12">
            <Loader2 className="animate-spin text-sage-300" aria-hidden="true" />
          </div>
        )}
        {state.store && (
          <>
            <Checklist store={state.store} />
            <ProductsSection store={state.store} reload={reload} />
            <ShippingSection store={state.store} reload={reload} />
          </>
        )}
      </main>
    </div>
  );
};

export default StorePage;
