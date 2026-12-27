import React, { useCallback, useEffect, useState } from 'react';
import { Check, EyeOff, Link2, Loader2, Mail, MessageCircle, MessageSquareReply, Star, Trash2 } from 'lucide-react';
import AppHeader from '../../components/nfc/AppHeader';
import { ActionButton, Alert, CopyButton, Field, Pagination, Section, inputClass, selectClass } from '../../components/nfc/ui';
import useNoIndex from '../../hooks/useNoIndex';
import { api } from '../../lib/api';
import { HIDE_REASONS, REVIEW_FILTERS, reviewWhatsappHref } from '../../lib/reviews';
import { Stars } from '../../site/reviews/Stars';
import { averageText, reviewCount } from '../../site/reviews/text';
import AdminNav from './AdminNav';

const day = (iso) => new Date(iso).toLocaleDateString();

/** New personal link, shown only once: copy it, share it by WhatsApp, and whether the email went out. */
const LinkBox = ({ invitation }) => {
  const { review, reviewUrl, email } = invitation;
  return (
    <div className="space-y-3 rounded-2xl border border-white/[0.06] bg-white/[0.03] p-4">
      <p className="text-sm font-semibold text-ink-50">Review link for {review.customer.name}</p>
      <p className="break-all rounded-xl border border-white/[0.08] bg-ink-900/60 px-3 py-2 font-mono text-xs text-ink-100">{reviewUrl}</p>
      <div className="flex flex-wrap gap-2">
        <CopyButton value={reviewUrl} label="Copy link" />
        <a
          href={reviewWhatsappHref({ name: review.customer.name, about: review.about, url: reviewUrl })}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full bg-whatsapp px-4 py-2 text-sm font-semibold text-[#0b3d1f] transition-colors hover:bg-[#1eb457]"
        >
          <MessageCircle size={15} aria-hidden="true" /> Send by WhatsApp
        </a>
      </div>
      {email.sent ? (
        <Alert kind="success">Email sent to {review.customer.email}.</Alert>
      ) : (
        <Alert kind="info">
          {email.reason === 'Email sending skipped' ? 'No email was sent.' : `The email was not sent (${email.reason}).`} Copy the link now: for security it can't be shown again, only replaced.
        </Alert>
      )}
    </div>
  );
};

const OTHER = 'other';

/** Link for a client who didn't buy online: software projects, in-person sales… */
const InviteForm = ({ products, onCreated }) => {
  const blank = { name: '', email: '', bought: '', about: '', sendEmail: true };
  const [form, setForm] = useState(blank);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [invitation, setInvitation] = useState(null);
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const canEmail = Boolean(form.email.trim());

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { name, email, bought, about, sendEmail } = form;
      const what = bought === OTHER ? { about } : { productId: bought };
      const data = await api('/api/admin/reviews', { method: 'POST', body: { name, email, ...what, sendEmail: sendEmail && canEmail } });
      setInvitation(data);
      setForm(blank);
      onCreated();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Section
      title="Ask a client for a review"
      description="Online orders are asked automatically 10 days after you ship them. Use this for everyone else: software projects, in-person sales…"
    >
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="invite-name" label="Client name">
            <input id="invite-name" className={inputClass} value={form.name} onChange={set('name')} required minLength={2} maxLength={80} autoComplete="off" />
          </Field>
          <Field id="invite-email" label="Email (optional)">
            <input id="invite-email" type="email" className={inputClass} value={form.email} onChange={set('email')} maxLength={254} autoComplete="off" />
          </Field>
          <Field id="invite-bought" label="What did they get?">
            <select id="invite-bought" className={`${selectClass} w-full py-2.5`} value={form.bought} onChange={set('bought')} required>
              <option value="">Choose…</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
              <option value={OTHER}>Something else</option>
            </select>
          </Field>
          {form.bought === OTHER && (
            <Field id="invite-about" label="Describe it" hint="Shown next to the review. Example: Custom software">
              <input id="invite-about" className={inputClass} value={form.about} onChange={set('about')} required minLength={2} maxLength={80} autoComplete="off" />
            </Field>
          )}
        </div>
        {canEmail && (
          <label className="flex items-center gap-2 text-sm text-ink-100">
            <input type="checkbox" className="size-4 accent-sage-300" checked={form.sendEmail} onChange={(e) => setForm((f) => ({ ...f, sendEmail: e.target.checked }))} />
            Email them the link
          </label>
        )}
        <Alert>{error}</Alert>
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-full bg-sage-300 px-5 py-2.5 text-sm font-semibold text-ink-950 transition-colors hover:bg-sage-200 disabled:opacity-60"
        >
          {busy ? <Loader2 size={15} className="animate-spin" aria-hidden="true" /> : <Link2 size={15} aria-hidden="true" />}
          {canEmail && form.sendEmail ? 'Create link and send it' : 'Create link'}
        </button>
      </form>
      {invitation && <LinkBox invitation={invitation} />}
    </Section>
  );
};

/** Runs one admin action at a time and keeps its error. */
function useAction(onDone) {
  const [state, setState] = useState({ busy: '', error: '' });
  const run = async (name, request) => {
    setState({ busy: name, error: '' });
    try {
      const data = await request();
      setState({ busy: '', error: '' });
      onDone(name, data);
    } catch (err) {
      setState({ busy: '', error: err.message });
    }
  };
  return { ...state, run };
}

const Invitation = ({ review, onChange }) => {
  const [invitation, setInvitation] = useState(null);
  const { busy, error, run } = useAction((name, data) => (name === 'delete' ? onChange() : setInvitation(data)));
  const renew = (name, sendEmail) => run(name, () => api(`/api/admin/reviews/${review.id}/link`, { method: 'POST', body: { sendEmail } }));
  const remove = () => {
    if (window.confirm(`Delete the invitation for ${review.customer.name}? Their link will stop working.`)) {
      run('delete', () => api(`/api/admin/reviews/${review.id}`, { method: 'DELETE' }));
    }
  };

  return (
    <li className="surface space-y-3 rounded-3xl p-4 sm:p-5">
      <div>
        <p className="font-semibold text-ink-50">{review.customer.name || review.customer.email}</p>
        <p className="mt-0.5 break-words text-sm text-ink-200">
          {[review.about, review.customer.email, review.orderNumber && `Order ${review.orderNumber}`].filter(Boolean).join(' · ')}
        </p>
        <p className="mt-0.5 text-sm text-ink-200">
          {review.invitedAt ? `Email sent ${day(review.invitedAt)}` : 'No email sent'} · link valid until {day(review.expiresAt)}
        </p>
      </div>
      <Alert>{error}</Alert>
      {invitation && <LinkBox invitation={invitation} />}
      <div className="flex flex-wrap gap-2">
        <ActionButton icon={Link2} busy={busy === 'link'} disabled={!!busy} onClick={() => renew('link', false)}>
          Get a new link
        </ActionButton>
        {review.customer.email && (
          <ActionButton icon={Mail} busy={busy === 'email'} disabled={!!busy} onClick={() => renew('email', true)}>
            {review.invitedAt ? 'Email it again' : 'Email it'}
          </ActionButton>
        )}
        <ActionButton icon={Trash2} danger busy={busy === 'delete'} disabled={!!busy} onClick={remove}>
          Delete
        </ActionButton>
      </div>
    </li>
  );
};

const ReviewItem = ({ review, onChange }) => {
  const [open, setOpen] = useState(''); // '' | 'hide' | 'reply'
  const [reason, setReason] = useState('');
  const [reply, setReply] = useState(review.reply);
  const { busy, error, run } = useAction(onChange);
  const path = `/api/admin/reviews/${review.id}`;
  const toggle = (panel) => setOpen((o) => (o === panel ? '' : panel));

  return (
    <li className="surface space-y-4 rounded-3xl p-4 sm:p-5">
      <div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <Stars value={review.rating} />
          <span className="font-semibold text-ink-50 [overflow-wrap:anywhere]">{review.displayName}</span>
          <span className="text-sm text-ink-200">
            {review.about} · {day(review.submittedAt)}
          </span>
        </div>
        {review.comment ? (
          <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-ink-50 [overflow-wrap:anywhere]">{review.comment}</p>
        ) : (
          <p className="mt-3 text-[15px] text-ink-200">No comment, only stars.</p>
        )}
      </div>
      <p className="break-words text-sm text-ink-200">
        Only you see this: {[review.customer.name, review.customer.email, review.orderNumber && `order ${review.orderNumber}`].filter(Boolean).join(' · ')}
      </p>
      {review.status === 'hidden' && <Alert kind="info">Hidden: {HIDE_REASONS[review.hiddenReason]}</Alert>}
      {review.reply && open !== 'reply' && (
        <div className="rounded-2xl bg-white/[0.04] px-4 py-3 text-sm leading-relaxed text-ink-100 [overflow-wrap:anywhere]">
          <p className="mb-0.5 font-semibold text-ink-50">Your reply</p>
          <p className="whitespace-pre-line">{review.reply}</p>
        </div>
      )}
      <Alert>{error}</Alert>

      <div className="flex flex-wrap gap-2">
        {review.status !== 'published' && (
          <ActionButton icon={Check} busy={busy === 'publish'} disabled={!!busy} onClick={() => run('publish', () => api(`${path}/publish`, { method: 'POST' }))}>
            Publish
          </ActionButton>
        )}
        <ActionButton icon={MessageSquareReply} disabled={!!busy} onClick={() => toggle('reply')}>
          {review.reply ? 'Edit reply' : 'Reply'}
        </ActionButton>
        {review.status !== 'hidden' && (
          <ActionButton icon={EyeOff} danger disabled={!!busy} onClick={() => toggle('hide')}>
            Hide
          </ActionButton>
        )}
      </div>

      {open === 'hide' && (
        <form
          className="space-y-3 rounded-2xl border border-white/[0.07] p-4"
          onSubmit={(e) => {
            e.preventDefault();
            run('hide', () => api(`${path}/hide`, { method: 'POST', body: { reason } }));
          }}
        >
          <Field id={`reason-${review.id}`} label="Why should it be hidden?" hint="A low rating is not a reason: US rules (FTC) don't allow hiding bad reviews while showing the good ones. Reply to it instead.">
            <select id={`reason-${review.id}`} className={`${selectClass} w-full py-2.5 sm:w-80`} value={reason} onChange={(e) => setReason(e.target.value)} required>
              <option value="">Choose a reason…</option>
              {Object.entries(HIDE_REASONS).map(([id, text]) => (
                <option key={id} value={id}>
                  {text}
                </option>
              ))}
            </select>
          </Field>
          <ActionButton type="submit" icon={EyeOff} danger busy={busy === 'hide'} disabled={!!busy}>
            Hide this review
          </ActionButton>
        </form>
      )}

      {open === 'reply' && (
        <form
          className="space-y-3 rounded-2xl border border-white/[0.07] p-4"
          onSubmit={(e) => {
            e.preventDefault();
            run('reply', () => api(`${path}/reply`, { method: 'PUT', body: { reply } }));
          }}
        >
          <Field id={`reply-${review.id}`} label="Your reply" hint="Public, under the review. Leave it empty to remove it.">
            <textarea id={`reply-${review.id}`} rows={3} maxLength={1000} className={inputClass} value={reply} onChange={(e) => setReply(e.target.value)} />
          </Field>
          <ActionButton type="submit" icon={Check} busy={busy === 'reply'} disabled={!!busy || reply.trim() === review.reply}>
            Save reply
          </ActionButton>
        </form>
      )}
    </li>
  );
};

const EMPTY = {
  pending: 'Nothing to approve.',
  published: 'No published reviews yet. The website shows them from the first one.',
  hidden: 'No hidden reviews.',
  invited: 'No invitations waiting for an answer.',
};

const ReviewsPage = () => {
  useNoIndex('Reviews · Admin');
  const [filter, setFilter] = useState('pending');
  const [page, setPage] = useState(1);
  const [state, setState] = useState({ status: 'loading', data: null, error: '' });
  const [products, setProducts] = useState([]);
  const [reloadKey, setReloadKey] = useState(0);
  const refresh = useCallback(() => setReloadKey((k) => k + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    api('/api/admin/store', { signal: controller.signal })
      .then((data) => setProducts(data.products))
      .catch(() => {});
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    api(`/api/admin/reviews?${new URLSearchParams({ status: filter, page })}`, { signal: controller.signal })
      .then((data) => {
        if (page > data.pages) setPage(data.pages); // the last one of this page was just moved
        else setState({ status: 'ready', data, error: '' });
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setState({ status: 'error', data: null, error: err.message });
      });
    return () => controller.abort();
  }, [filter, page, reloadKey]);

  const { data } = state;
  const choose = (id) => {
    if (id === filter) return;
    setFilter(id);
    setPage(1);
    setState((s) => ({ ...s, status: 'loading' }));
  };

  return (
    <div className="min-h-screen bg-ink-900">
      <AppHeader subtitle="SUPER ADMIN · REVIEWS" />
      <main className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <AdminNav refreshKey={reloadKey} />
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-[-0.03em] text-ink-50 sm:text-3xl">Customer reviews</h1>
            <p className="mt-1 text-ink-100">Approve them to show them in the shop and on the home page.</p>
          </div>
          {data?.summary.count > 0 && (
            <p className="flex items-center gap-2 text-sm text-ink-200">
              <Stars value={data.summary.average} /> <span className="nums font-semibold text-ink-50">{averageText(data.summary.average)}</span> {reviewCount(data.summary.count)} published
            </p>
          )}
        </div>

        <InviteForm products={products} onCreated={refresh} />

        <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <div className="flex w-fit gap-1 rounded-full border border-white/[0.08] bg-white/[0.03] p-1">
            {REVIEW_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={filter === f.id}
                onClick={() => choose(f.id)}
                className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  filter === f.id ? 'bg-sage-300 text-ink-950' : 'text-ink-200 hover:bg-white/[0.05] hover:text-ink-50'
                }`}
              >
                {f.label}
                {data?.counts[f.id] > 0 && <span className="nums"> ({data.counts[f.id]})</span>}
              </button>
            ))}
          </div>
        </div>

        {filter === 'pending' && data?.counts.pending > 0 && (
          <p className="text-sm leading-relaxed text-ink-200">
            Publish good and bad ones. Leaving a bad review here waiting is the same as hiding it: reply to it, that builds more trust than a perfect score.
          </p>
        )}

        {state.status === 'error' && <Alert>{state.error}</Alert>}
        {state.status === 'loading' && (
          <div className="flex justify-center py-12">
            <Loader2 className="animate-spin text-sage-300" aria-hidden="true" />
          </div>
        )}
        {state.status === 'ready' && data.items.length === 0 && (
          <div className="flex flex-col items-center gap-2 rounded-3xl border border-dashed border-white/10 bg-white/[0.02] p-10 text-center text-ink-200">
            <Star size={28} className="text-sage-300" aria-hidden="true" />
            {EMPTY[filter]}
          </div>
        )}
        {state.status === 'ready' && data.items.length > 0 && (
          <>
            <ul className="space-y-3">
              {data.items.map((r) =>
                r.status === 'invited' ? (
                  <Invitation key={r.id} review={r} onChange={refresh} />
                ) : (
                  <ReviewItem key={`${r.id}-${r.reply}`} review={r} onChange={refresh} />
                ),
              )}
            </ul>
            <Pagination page={data.page} pages={data.pages} onChange={setPage} />
          </>
        )}
      </main>
    </div>
  );
};

export default ReviewsPage;
