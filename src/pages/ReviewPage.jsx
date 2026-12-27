import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircleIcon, StarIcon } from '@phosphor-icons/react';
import { Loader2 } from 'lucide-react';
import { Alert, Field, inputClass } from '../components/nfc/ui';
import useNoIndex from '../hooks/useNoIndex';
import { api } from '../lib/api';
import { cn } from '../site/lib/cn';
import { SITE } from '../site/lib/site';
import { GoogleReviewLink } from '../site/reviews/GoogleReviewLink';
import { Stars } from '../site/reviews/Stars';

const MEANING = { 1: 'Very bad', 2: 'Bad', 3: 'OK', 4: 'Good', 5: 'Excellent' };
const MAX_COMMENT = 1000;

/** Five radio buttons drawn as stars, so arrows and screen readers work as in any other form. */
const StarPicker = ({ value, onChange }) => {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <fieldset>
      <legend className="mb-2 block text-sm font-medium text-ink-100">Your rating</legend>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <div className="-ml-1.5 flex" onPointerLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <label
              key={n}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(n)}
              className="cursor-pointer rounded-lg p-1.5 has-focus-visible:outline-2 has-focus-visible:outline-sage-300"
            >
              <input type="radio" name="rating" value={n} checked={value === n} onChange={() => onChange(n)} className="sr-only" />
              <span className="sr-only">
                {n} {n === 1 ? 'star' : 'stars'}: {MEANING[n]}
              </span>
              <StarIcon
                weight="fill"
                aria-hidden="true"
                className={cn('size-9 transition-colors duration-150', n <= shown ? 'text-gold-400' : 'text-ink-500')}
              />
            </label>
          ))}
        </div>
        <span aria-hidden="true" className="text-[15px] font-medium text-ink-50">
          {MEANING[shown] || ''}
        </span>
      </div>
    </fieldset>
  );
};

const ReviewForm = ({ token, invitation, onSent }) => {
  const [form, setForm] = useState({ rating: 0, comment: '', displayName: invitation.name });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.rating) {
      setError('Choose from 1 to 5 stars.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await api('/api/public/reviews', { method: 'POST', auth: false, body: { token, ...form } });
      onSent({ rating: form.rating, comment: form.comment.trim(), name: form.displayName.trim() });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.03em] text-ink-50 sm:text-3xl">How is your {invitation.about}?</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-ink-200">Good or bad, your honest opinion helps us improve and helps other people decide.</p>
      </div>
      <StarPicker
        value={form.rating}
        onChange={(rating) => {
          setForm((f) => ({ ...f, rating }));
          setError('');
        }}
      />
      <Field id="review-comment" label="Comment (optional)" hint={form.comment.length > MAX_COMMENT - 200 ? `${form.comment.length} of ${MAX_COMMENT} characters` : ''}>
        <textarea
          id="review-comment"
          rows={5}
          maxLength={MAX_COMMENT}
          className={`${inputClass} resize-y text-base`}
          value={form.comment}
          onChange={set('comment')}
          placeholder="What do you like? What could be better?"
        />
      </Field>
      <Field id="review-name" label="Name to show" hint="This is the only personal detail people will see.">
        <input
          id="review-name"
          className={`${inputClass} text-base`}
          value={form.displayName}
          onChange={set('displayName')}
          required
          minLength={2}
          maxLength={60}
          autoComplete="off"
        />
      </Field>
      <Alert>{error}</Alert>
      <button
        type="submit"
        disabled={busy}
        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-sage-300 px-6 text-base font-semibold text-ink-950 transition-colors hover:bg-sage-200 disabled:opacity-60"
      >
        {busy && <Loader2 size={18} className="animate-spin" aria-hidden="true" />}
        {busy ? 'Sending…' : 'Send my review'}
      </button>
      <p className="text-sm leading-relaxed text-ink-200">Your review will be public on our website after we check it for spam, insults and private data. We never hide one for being negative.</p>
    </form>
  );
};

/** Everyone sees the Google button here, whatever stars they gave. */
const ThankYou = ({ review, about, justSent }) => (
  <div>
    <CheckCircleIcon weight="fill" className="size-11 text-sage-300" aria-hidden="true" />
    <h1 role={justSent ? 'status' : undefined} className="mt-4 text-2xl font-semibold tracking-[-0.03em] text-ink-50 sm:text-3xl">
      {justSent ? 'Thank you! We got your review.' : 'You already sent this review'}
    </h1>
    <div className="mt-5 rounded-2xl bg-white/[0.04] p-4">
      <Stars value={review.rating} />
      {review.comment && <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-ink-50 [overflow-wrap:anywhere]">{review.comment}</p>}
      <p className="mt-2 text-sm text-ink-200 [overflow-wrap:anywhere]">
        {review.name} · {about}
      </p>
    </div>
    <h2 className="mt-8 text-lg font-semibold tracking-[-0.02em] text-ink-50">Do you use Google?</h2>
    <p className="mt-1 text-[15px] leading-relaxed text-ink-200">You can also share your experience there. It helps other people find us.</p>
    <GoogleReviewLink className="mt-4 h-12 w-full" />
  </div>
);

/** Personal link from the invitation: a customer writes their review once. */
const ReviewPage = () => {
  useNoIndex('Write a review · APV');
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const [state, setState] = useState(token ? { view: 'loading' } : { view: 'invalid', error: 'This link is missing information.' });

  useEffect(() => {
    if (!token) return undefined;
    const controller = new AbortController();
    api('/api/public/reviews/open', { method: 'POST', body: { token }, auth: false, signal: controller.signal })
      .then((data) => setState({ view: data.status === 'invited' ? 'form' : 'sent', data }))
      .catch((err) => {
        if (err.name === 'AbortError') return;
        const badLink = err.status === 400 || err.status === 404;
        setState({ view: 'invalid', error: badLink ? 'This link is not complete or has expired.' : err.message });
      });
    return () => controller.abort();
  }, [token]);

  const { view, data, error, justSent } = state;
  return (
    <main className="relative isolate flex min-h-screen flex-col items-center justify-center overflow-hidden bg-ink-900 px-4 py-12 text-ink-50">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-grid opacity-50 mask-radial" />
      <div className="surface w-full max-w-lg rounded-4xl p-6 sm:p-9">
        {view === 'loading' && (
          <div role="status" className="flex flex-col items-center gap-3 py-10 text-sm text-ink-200">
            <Loader2 className="animate-spin text-sage-300" aria-hidden="true" />
            Opening… this can take a few seconds.
          </div>
        )}
        {view === 'invalid' && (
          <div>
            <h1 className="text-2xl font-semibold tracking-[-0.03em] text-ink-50">We can't open this review</h1>
            <p className="mt-2 text-[15px] leading-relaxed text-ink-200">{error} If you want to tell us something, write to{' '}
              <a href={`mailto:${SITE.email}`} className="font-medium text-sage-300 underline underline-offset-4">
                {SITE.email}
              </a>
              .</p>
          </div>
        )}
        {view === 'form' && (
          <ReviewForm token={token} invitation={data} onSent={(review) => setState({ view: 'sent', justSent: true, data: { ...data, review } })} />
        )}
        {view === 'sent' && <ThankYou review={data.review} about={data.about} justSent={justSent} />}
      </div>
      <Link to="/" className="mt-6 rounded-md text-sm text-ink-200 transition-colors hover:text-ink-50">
        APV Business Solutions
      </Link>
    </main>
  );
};

export default ReviewPage;
