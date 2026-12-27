import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowCounterClockwiseIcon, CheckIcon, HandTapIcon } from '@phosphor-icons/react';
import BookingWidget from '../../components/nfc/BookingWidget';
import CardProfile from '../../components/nfc/CardProfile';
import { bookingAccent, cardPageClass } from '../../components/nfc/cardPage';
import { inputClass } from '../../components/nfc/ui';
import { ACCENT_PRESETS, initials, readableOn } from '../../lib/nfc';
import { cn } from '../lib/cn';
import { EASE_OUT_EXPO } from '../lib/motion';
import { Button } from '../ui/Button';
import { PhoneFrame } from '../nfc/Phone';
import { useFitScale } from '../nfc/hooks';
import { DEMO_SAMPLES, DEMO_VISITOR, customize, demoBooking, describeAction } from './demo';
import '../nfc/nfc.css';

const SAVE_CONTACT = '#save-contact';
const PHONE = { width: 340, height: 700, bezel: 18 };
const CARD_WIDTH = 366; // the card is drawn as on a common phone and scaled to the mockup's screen

const BLANK = { name: '', title: '', color: '' };

/**
 * "What people see when they tap": the real digital card inside a phone, to touch and personalize.
 * Nothing is sent or saved. `canOrder` adds the way back to the products.
 */
export function CardDemo({ canOrder }) {
  const [sampleId, setSampleId] = useState(DEMO_SAMPLES[0].id);
  const [own, setOwn] = useState(BLANK);
  const sample = DEMO_SAMPLES.find((s) => s.id === sampleId);
  const profile = customize(sample, own);
  const changed = Object.values(own).some(Boolean);
  const id = useId();
  const set = (key) => (e) => setOwn((o) => ({ ...o, [key]: e.target.value }));

  return (
    <section
      id="demo"
      aria-labelledby="demo-title"
      className="relative isolate mt-20 grid gap-y-8 sm:mt-24 sm:overflow-hidden sm:rounded-4xl sm:border sm:border-white/[0.07] sm:bg-white/[0.02] sm:p-10 lg:grid-cols-12 lg:grid-rows-[1fr_auto_auto_1fr] lg:gap-x-10 lg:px-14 lg:py-12"
    >
      <div
        aria-hidden="true"
        className="absolute right-0 top-1/2 -z-10 hidden size-[48rem] -translate-y-1/2 translate-x-1/4 rounded-full bg-[radial-gradient(closest-side,rgba(148,163,120,0.16),transparent)] sm:block"
      />

      <div className="min-w-0 max-w-lg lg:col-span-6 lg:row-start-2">
        <h2 id="demo-title" className="text-3xl font-semibold tracking-[-0.035em] text-ink-50 sm:text-4xl">
          This is what people see when they tap
        </h2>
        <p className="mt-4 text-base leading-relaxed text-ink-200">
          Every product opens a card like this one. Touch it like on your phone: save the contact, open the links, book a test appointment.
        </p>

        <div role="group" aria-label="Sample cards" className="mt-7 flex flex-wrap gap-2">
          {DEMO_SAMPLES.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={s.id === sampleId}
              onClick={() => setSampleId(s.id)}
              className={cn(
                'h-11 rounded-full border px-3 text-sm font-medium transition-colors sm:px-5 sm:text-[15px]',
                s.id === sampleId
                  ? 'border-sage-300 bg-sage-300 text-ink-950'
                  : 'border-white/10 bg-white/[0.03] text-ink-100 hover:border-white/20 hover:bg-white/[0.07] hover:text-ink-50',
              )}
            >
              {s.label}
            </button>
          ))}
        </div>

        <h3 className="mt-8 text-lg font-semibold tracking-[-0.02em] text-ink-50">See it with your name</h3>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4">
          <DemoField id={`${id}-name`} label="Name" value={own.name} onChange={set('name')} placeholder={sample.profile.fullName} maxLength={40} />
          <DemoField id={`${id}-title`} label="Job title" value={own.title} onChange={set('title')} placeholder={sample.profile.jobTitle} maxLength={40} />
        </div>
        <fieldset className="mt-5">
          <legend className="mb-2 text-sm font-medium text-ink-100">Color</legend>
          <div className="-ml-1 flex flex-wrap sm:-ml-1.5">
            {ACCENT_PRESETS.map((color) => (
              <Swatch key={color} name={`${id}-color`} color={color} checked={profile.accentColor === color} onChange={set('color')} />
            ))}
          </div>
        </fieldset>
      </div>

      <div className="min-w-0 self-center lg:col-span-6 lg:col-start-7 lg:row-span-4 lg:row-start-1">
        <DemoPhone key={sampleId} sample={sample} profile={profile} />
      </div>

      <div className="min-w-0 lg:col-span-6 lg:row-start-3">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 empty:hidden">
          {canOrder && <Button to="#products">Choose your product</Button>}
          {changed && (
            <button type="button" onClick={() => setOwn(BLANK)} className="inline-flex min-h-11 items-center gap-2 text-[15px] text-ink-200 transition-colors hover:text-ink-50">
              <ArrowCounterClockwiseIcon className="size-4" aria-hidden="true" /> Back to the sample
            </button>
          )}
        </div>
        <p className="mt-5 text-sm leading-relaxed text-ink-200">Sample people and businesses. Nothing you type here is sent or saved.</p>
      </div>
    </section>
  );
}

function DemoField({ id, label, ...input }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink-100">
        {label}
      </label>
      <input id={id} type="text" autoComplete="off" className={`${inputClass} text-base`} {...input} />
    </div>
  );
}

const COLOR_NAMES = {
  '#263646': 'Navy',
  '#94A378': 'Sage',
  '#E4B34C': 'Gold',
  '#1F4E79': 'Blue',
  '#7A2E3A': 'Wine',
  '#2F6B5E': 'Green',
  '#5B3F8C': 'Purple',
  '#111827': 'Black',
};

function Swatch({ name, color, checked, onChange }) {
  return (
    <label className="grid size-10 cursor-pointer place-items-center rounded-full sm:size-11 has-focus-visible:outline-2 has-focus-visible:outline-sage-300">
      <input type="radio" name={name} value={color} checked={checked} onChange={onChange} className="sr-only" />
      <span className="sr-only">{COLOR_NAMES[color] || color}</span>
      <span
        aria-hidden="true"
        className={cn('grid size-8 place-items-center rounded-full ring-1 ring-white/25 transition-shadow', checked && 'ring-2 ring-ink-50 ring-offset-2 ring-offset-ink-900')}
        style={{ backgroundColor: color, color: readableOn(color) }}
      >
        {checked && <CheckIcon weight="bold" className="size-4" />}
      </span>
    </label>
  );
}

/** Phone with the card. Links never leave the page: they say what they would do on a real card. */
function DemoPhone({ sample, profile }) {
  const dark = profile.theme === 'dark';
  const { ref, scale } = useFitScale(PHONE.width);
  const width = PHONE.width * scale;
  const service = useMemo(() => demoBooking(sample), [sample]);
  const [message, setMessage] = useState(null);
  const [contactOpen, setContactOpen] = useState(false);
  const lastFocus = useRef(null);
  const accent = bookingAccent(profile.accentColor, dark);

  useEffect(() => {
    if (!message) return undefined;
    const timer = window.setTimeout(() => setMessage(null), 3500);
    return () => window.clearTimeout(timer);
  }, [message]);

  const intercept = (event) => {
    const link = event.target.closest?.('a');
    if (!link) return;
    event.preventDefault();
    const href = link.getAttribute('href') || '';
    if (href === SAVE_CONTACT) {
      lastFocus.current = link;
      setMessage(null);
      setContactOpen(true);
    } else {
      setMessage({ id: Date.now(), text: `On a real card this ${describeAction(href, link.textContent.trim())}.` });
    }
  };

  // Back to "Save Contact" once the card is active again (while the sheet is open it can't take the focus)
  useEffect(() => {
    if (!contactOpen) lastFocus.current?.focus({ preventScroll: true });
  }, [contactOpen]);

  return (
    <div ref={ref} className="mx-auto flex w-full max-w-[340px] flex-col items-center">
      <PhoneFrame style={{ width, height: PHONE.height * scale }}>
        <div
          data-lenis-prevent
          role="region"
          aria-label={`Digital card of ${profile.fullName} (sample)`}
          tabIndex={0}
          onClickCapture={intercept}
          onAuxClickCapture={intercept}
          inert={contactOpen}
          className={cn(
            cardPageClass(dark),
            'nfc-demo-card absolute inset-0 overflow-y-auto overflow-x-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
          )}
        >
          <div style={{ zoom: (width - PHONE.bezel) / CARD_WIDTH }}>
            <CardProfile profile={profile} vcardHref={SAVE_CONTACT} headingAs="h3">
              <BookingWidget
                code={`demo-${sample.id}`}
                booking={sample.booking}
                accent={accent}
                onAccent={readableOn(accent)}
                service={service}
                visitor={DEMO_VISITOR}
              />
            </CardProfile>
          </div>
        </div>

        <AnimatePresence>
          {contactOpen && <ContactSheet key="contact" profile={profile} onClose={() => setContactOpen(false)} />}
        </AnimatePresence>

        <div role="status" className="pointer-events-none absolute inset-x-3 bottom-4 z-30">
          <AnimatePresence mode="popLayout">
            {message && (
              <motion.p
                key={message.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
                className="rounded-2xl bg-ink-950/95 px-4 py-3 text-sm leading-snug text-ink-50 shadow-[0_12px_30px_-8px_rgba(2,6,10,0.7)] ring-1 ring-white/10 [overflow-wrap:anywhere]"
              >
                {message.text}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </PhoneFrame>
      <p className="mt-5 flex items-center gap-2 text-sm text-ink-200">
        <HandTapIcon className="size-4 text-sage-300" aria-hidden="true" /> Scroll and tap inside the phone
      </p>
    </div>
  );
}

/** What the phone shows after "Save Contact". */
function ContactSheet({ profile, onClose }) {
  const button = useRef(null);
  useEffect(() => button.current?.focus({ preventScroll: true }), []);

  const rows = [
    ['Phone', profile.phone],
    ['Email', profile.email],
    ['Website', profile.website.replace('https://', '')],
  ].filter(([, value]) => value);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="absolute inset-0 z-10 flex items-end bg-black/50"
      onClick={onClose}
      onKeyDown={(e) => e.key === 'Escape' && onClose()}
    >
      <motion.div
        role="dialog"
        aria-label="New contact (sample)"
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
        onClick={(e) => e.stopPropagation()}
        className="w-full rounded-t-[1.75rem] bg-[#F2F3F5] px-5 pb-7 pt-5 text-[#1b2733]"
      >
        <div className="flex items-center gap-3.5">
          <span
            aria-hidden="true"
            className="grid size-14 shrink-0 place-items-center rounded-full text-lg font-bold"
            style={{ backgroundColor: profile.accentColor, color: readableOn(profile.accentColor) }}
          >
            {initials(profile.fullName)}
          </span>
          <div className="min-w-0">
            <p className="text-lg font-semibold leading-tight [overflow-wrap:anywhere]">{profile.fullName}</p>
            <p className="mt-0.5 text-sm text-[#52606d] [overflow-wrap:anywhere]">{[profile.jobTitle, profile.company].filter(Boolean).join(' · ')}</p>
          </div>
        </div>
        <dl className="mt-4 divide-y divide-black/[0.07] rounded-2xl bg-white px-4">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-3 py-2.5 text-sm">
              <dt className="text-[#52606d]">{label}</dt>
              <dd className="min-w-0 truncate font-medium">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-sm leading-snug text-[#52606d]">On a real card, this contact is saved on their phone with one tap.</p>
        <button
          ref={button}
          type="button"
          onClick={onClose}
          className="mt-4 h-12 w-full rounded-full bg-[#1b2733] text-[15px] font-semibold text-white transition-colors hover:bg-[#2a3a4a]"
        >
          Done
        </button>
      </motion.div>
    </motion.div>
  );
}
