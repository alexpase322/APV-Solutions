import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Loader2, Package, Pencil, RefreshCw, Save, Search, Truck } from 'lucide-react';
import AppHeader from '../../components/nfc/AppHeader';
import { ActionButton, Alert, CopyButton, Field, Pagination, ProductBadge, inputClass, selectClass } from '../../components/nfc/ui';
import AdminNav from './AdminNav';
import { api } from '../../lib/api';
import { formatMoney } from '../../lib/money';
import { CARRIERS, ORDER_FILTERS, ORDER_STATUS, addressLines, shippingCheckText, stripePaymentUrl } from '../../lib/orders';
import useNoIndex from '../../hooks/useNoIndex';

const PAID = ['paid', 'shipped', 'refunded'];
const label = 'mb-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-ink-200';
const box = 'rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4';

/** "Mark as shipped", and later correcting the carrier or tracking number. */
const ShipForm = ({ order, onDone, onCancel }) => {
  const shipped = order.status === 'shipped';
  const savedCarrier = order.tracking?.carrier || '';
  const [form, setForm] = useState({
    carrier: savedCarrier ? (CARRIERS.includes(savedCarrier) ? savedCarrier : 'Other') : 'USPS',
    trackingNumber: order.tracking?.number || '',
    sendEmail: true,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const body = { ...form, carrier: form.carrier === 'Other' ? '' : form.carrier };
      const data = await api(`/api/admin/orders/${order.id}/ship`, { method: 'POST', body });
      const emailProblem = form.sendEmail && !data.email.sent ? ` The email to the customer was not sent: ${data.email.reason}` : '';
      onDone(`Order ${order.number} ${shipped ? 'updated' : 'marked as shipped'}.${emailProblem}`, emailProblem ? 'info' : 'success');
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className={`${box} space-y-4`}>
      <Alert>{error}</Alert>
      <div className="grid gap-4 sm:grid-cols-[10rem_1fr]">
        <Field id={`carrier-${order.id}`} label="Carrier">
          <select id={`carrier-${order.id}`} className={`${selectClass} w-full py-2.5`} value={form.carrier} onChange={(e) => setForm((f) => ({ ...f, carrier: e.target.value }))}>
            {CARRIERS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </Field>
        <Field id={`tracking-${order.id}`} label="Tracking number (optional)">
          <input
            id={`tracking-${order.id}`}
            className={inputClass}
            value={form.trackingNumber}
            onChange={(e) => setForm((f) => ({ ...f, trackingNumber: e.target.value }))}
            maxLength={60}
            autoComplete="off"
          />
        </Field>
      </div>
      <label className="flex items-center gap-2 text-sm text-ink-100">
        <input type="checkbox" className="size-4 accent-sage-300" checked={form.sendEmail} onChange={(e) => setForm((f) => ({ ...f, sendEmail: e.target.checked }))} />
        Email the customer {shipped ? 'the new tracking' : "that it's on the way"}
      </label>
      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-full bg-sage-300 px-5 py-2.5 text-sm font-semibold text-ink-950 transition-colors hover:bg-sage-200 disabled:opacity-60"
        >
          {busy ? <Loader2 size={15} className="animate-spin" aria-hidden="true" /> : <Truck size={15} aria-hidden="true" />}
          {shipped ? 'Save tracking' : 'Mark as shipped'}
        </button>
        <button type="button" onClick={onCancel} className="rounded-full px-4 py-2.5 text-sm font-semibold text-ink-200 hover:text-ink-50">
          Cancel
        </button>
      </div>
    </form>
  );
};

/** Internal notes, saved with their own button. */
const OrderNotes = ({ order, onSaved }) => {
  const [notes, setNotes] = useState(order.notes || '');
  const [state, setState] = useState({ busy: false, error: '' });
  const dirty = notes.trim() !== (order.notes || '');

  const save = async () => {
    setState({ busy: true, error: '' });
    try {
      const data = await api(`/api/admin/orders/${order.id}`, { method: 'PATCH', body: { notes } });
      onSaved(data.order);
      setState({ busy: false, error: '' });
    } catch (err) {
      setState({ busy: false, error: err.message });
    }
  };

  return (
    <div>
      <label htmlFor={`notes-${order.id}`} className={`block ${label}`}>
        Internal notes
      </label>
      <textarea
        id={`notes-${order.id}`}
        rows={2}
        maxLength={1000}
        className={`${inputClass} text-sm`}
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Only APV sees this"
      />
      {state.error && <p className="mt-1 text-xs text-red-300">{state.error}</p>}
      {dirty && (
        <div className="mt-2">
          <ActionButton icon={Save} busy={state.busy} onClick={save}>
            Save notes
          </ActionButton>
        </div>
      )}
    </div>
  );
};

const AccountBlock = ({ order, onChange }) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { state, card, note } = order.account;

  const retry = async () => {
    setBusy(true);
    setError('');
    try {
      const data = await api(`/api/admin/orders/${order.id}/account`, { method: 'POST' });
      onChange(data.order);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={box}>
      <p className={label}>Link to program on every product</p>
      <div className="mb-3 flex flex-wrap gap-1.5 text-xs">
        {order.units.map((u) => (
          <ProductBadge key={u.type} type={u.type} qty={u.qty} />
        ))}
      </div>
      {card ? (
        <>
          <p className="break-all rounded-xl border border-white/[0.08] bg-ink-950/50 px-3 py-2 font-mono text-sm text-ink-50">{card.url}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <CopyButton value={card.url} label="Copy link" />
            <Link
              to={`/admin/cards/${card.id}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-2 text-sm font-semibold text-ink-50 transition-colors hover:border-white/25 hover:bg-white/[0.07]"
            >
              <Pencil size={15} aria-hidden="true" /> Client profile
            </Link>
          </div>
          <p className="mt-3 text-xs text-ink-200">
            {state === 'linked' ? 'This customer already had a profile.' : 'New client, account created with this order.'}
            {card.ownerStatus === 'invited' && ' Waiting for them to activate it.'}
          </p>
        </>
      ) : (
        <p className="text-sm text-ink-100">{state === 'review' ? 'No link yet.' : 'The client account is being created…'}</p>
      )}
      {note && (
        <div className="mt-3">
          <Alert kind="info">{note}</Alert>
        </div>
      )}
      {error && (
        <div className="mt-3">
          <Alert>{error}</Alert>
        </div>
      )}
      {state === 'review' && (
        <div className="mt-3">
          <ActionButton icon={RefreshCw} busy={busy} onClick={retry}>
            Try again
          </ActionButton>
        </div>
      )}
    </div>
  );
};

const OrderItem = ({ order, onChange, onShipped }) => {
  const [shipping, setShipping] = useState(false);
  const status = ORDER_STATUS[order.status];
  const paid = PAID.includes(order.status);
  const address = addressLines(order.shippingAddress);
  const paymentUrl = stripePaymentUrl(order);

  return (
    <li className="surface space-y-5 rounded-3xl p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-base font-semibold text-ink-50">{order.number}</span>
            <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${status.cls}`}>{status.label}</span>
            {!order.livemode && (
              <span className="inline-flex rounded-full bg-gold-400 px-2.5 py-0.5 text-xs font-bold text-ink-950" title="Paid with Stripe test keys: no real money">
                TEST
              </span>
            )}
          </p>
          <p className="mt-1 text-sm text-ink-200">
            {order.paidAt ? `Paid ${new Date(order.paidAt).toLocaleString()}` : `Started ${new Date(order.createdAt).toLocaleString()}`}
            {order.shippedAt && ` · Shipped ${new Date(order.shippedAt).toLocaleDateString()}`}
          </p>
        </div>
        <div className="text-right">
          <p className="nums text-xl font-semibold tracking-[-0.02em] text-ink-50">{formatMoney(order.totalCents)}</p>
          {order.refundedCents > 0 && <p className="nums text-sm text-red-300">{formatMoney(order.refundedCents)} refunded</p>}
        </div>
      </div>

      <ul className="grid gap-1.5 text-sm">
        {order.items.map((item, i) => (
          <li key={`${item.name}-${i}`} className="flex justify-between gap-4">
            <span className="text-ink-100">
              {item.qty} × {item.name}
            </span>
            <span className="nums text-ink-200">{formatMoney(item.unitCents * item.qty)}</span>
          </li>
        ))}
        {paid && (
          <li className="flex justify-between gap-4">
            <span className="text-ink-100">{order.shippingMethod || 'Shipping'}</span>
            <span className="nums text-ink-200">{order.shippingCents ? formatMoney(order.shippingCents) : 'Free'}</span>
          </li>
        )}
        {order.taxCents > 0 && (
          <li className="flex justify-between gap-4">
            <span className="text-ink-100">Tax</span>
            <span className="nums text-ink-200">{formatMoney(order.taxCents)}</span>
          </li>
        )}
      </ul>

      {paid && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className={box}>
            <p className={label}>Ship to</p>
            <address className="text-sm not-italic leading-relaxed text-ink-50">
              {address.map((line, i) => (
                <span key={i} className="block">
                  {line}
                </span>
              ))}
            </address>
            <p className="mt-3 break-words text-sm text-ink-200">
              <a href={`mailto:${order.customer.email}`} className="hover:text-sage-300">
                {order.customer.email}
              </a>
              {order.customer.phone && (
                <>
                  {' · '}
                  <a href={`tel:${order.customer.phone}`} className="hover:text-sage-300">
                    {order.customer.phone}
                  </a>
                </>
              )}
            </p>
            <CopyButton value={address.join('\n')} label="Copy address" className="mt-3" />
            {order.shippingCheck && (
              <div className="mt-3">
                <Alert kind="info">{shippingCheckText(order.shippingCheck)}</Alert>
              </div>
            )}
          </div>
          <AccountBlock order={order} onChange={onChange} />
        </div>
      )}

      {order.status === 'shipped' && !shipping && (
        <p className="text-sm text-ink-100">
          {order.tracking?.carrier || order.tracking?.number ? (
            <>
              Tracking: {order.tracking.carrier} <span className="font-mono">{order.tracking.number}</span>
            </>
          ) : (
            'Shipped without a tracking number.'
          )}
        </p>
      )}

      {shipping && <ShipForm order={order} onCancel={() => setShipping(false)} onDone={onShipped} />}

      {paid && <OrderNotes order={order} onSaved={onChange} />}

      {(paid || paymentUrl) && (
        <div className="flex flex-wrap gap-2">
          {['paid', 'shipped'].includes(order.status) && !shipping && (
            <ActionButton icon={Truck} onClick={() => setShipping(true)}>
              {order.status === 'paid' ? 'Mark as shipped' : 'Edit tracking'}
            </ActionButton>
          )}
          {paymentUrl && (
            <a
              href={paymentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-2 text-sm font-semibold text-ink-50 transition-colors hover:border-white/25 hover:bg-white/[0.07]"
            >
              <ExternalLink size={15} aria-hidden="true" /> Payment and refunds in Stripe
            </a>
          )}
        </div>
      )}
    </li>
  );
};

const OrdersPage = () => {
  useNoIndex('Orders · Admin');
  const [filter, setFilter] = useState('paid');
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [state, setState] = useState({ status: 'loading', data: null, error: '' });
  const [reloadKey, setReloadKey] = useState(0);
  const [notice, setNotice] = useState(null);

  // Search while typing, without a request per key
  useEffect(() => {
    const id = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(id);
  }, [search]);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ status: filter, search: query, page });
    api(`/api/admin/orders?${params}`, { signal: controller.signal })
      .then((data) => setState({ status: 'ready', data, error: '' }))
      .catch((err) => {
        if (err.name !== 'AbortError') setState({ status: 'error', data: null, error: err.message });
      });
    return () => controller.abort();
  }, [filter, query, page, reloadKey]);

  const replace = useCallback((order) => {
    setState((s) => (s.data ? { ...s, data: { ...s.data, items: s.data.items.map((o) => (o.id === order.id ? order : o)) } } : s));
  }, []);

  const shipped = useCallback((message, kind) => {
    setNotice({ message, kind });
    setReloadKey((k) => k + 1);
  }, []);

  const current = ORDER_FILTERS.find((f) => f.id === filter);

  return (
    <div className="min-h-screen bg-ink-900">
      <AppHeader subtitle="SUPER ADMIN · ORDERS" />
      <main className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <AdminNav refreshKey={reloadKey} />
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em] text-ink-50 sm:text-3xl">Online orders</h1>
          <p className="mt-1 text-ink-100">Program the link on every product, ship it and mark it as shipped. Refunds are made in Stripe and show up here.</p>
        </div>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            <div className="flex w-fit gap-1 rounded-full border border-white/[0.08] bg-white/[0.03] p-1">
              {ORDER_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={filter === f.id}
                  onClick={() => {
                    setFilter(f.id);
                    setPage(1);
                    setNotice(null);
                    if (f.id !== filter) setState((s) => ({ ...s, status: 'loading' }));
                  }}
                  className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                    filter === f.id ? 'bg-sage-300 text-ink-950' : 'text-ink-200 hover:bg-white/[0.05] hover:text-ink-50'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
          <div className="relative lg:w-72">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300" aria-hidden="true" />
            <input
              type="search"
              aria-label="Search orders"
              className={`${inputClass} pl-10`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Order, name, email, tracking"
            />
          </div>
        </div>

        {notice && <Alert kind={notice.kind}>{notice.message}</Alert>}
        {state.status === 'error' && <Alert>{state.error}</Alert>}
        {state.status === 'loading' && (
          <div className="flex justify-center py-12">
            <Loader2 className="animate-spin text-sage-300" aria-hidden="true" />
          </div>
        )}
        {state.status === 'ready' && state.data.items.length === 0 && (
          <div className="flex flex-col items-center gap-2 rounded-3xl border border-dashed border-white/10 bg-white/[0.02] p-10 text-center text-ink-200">
            <Package size={28} className="text-sage-300" aria-hidden="true" />
            {query ? `No orders match “${query}” here.` : current.empty}
          </div>
        )}
        {state.status === 'ready' && state.data.items.length > 0 && (
          <>
            <ul className="space-y-4">
              {state.data.items.map((o) => (
                <OrderItem key={o.id} order={o} onChange={replace} onShipped={shipped} />
              ))}
            </ul>
            <Pagination page={state.data.page} pages={state.data.pages} onChange={setPage} />
          </>
        )}
      </main>
    </div>
  );
};

export default OrdersPage;
