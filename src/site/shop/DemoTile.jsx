import { Link } from 'react-router-dom';
import { ArrowDownIcon } from '@phosphor-icons/react';
import { initials, readableOn } from '../../lib/nfc';
import { DEMO_SAMPLES } from './demo';

/** Fills the empty cell of the product grid with a way to the card demo further down. */
export function DemoTile() {
  return (
    <Link
      to="#demo"
      className="group flex h-full flex-col justify-center rounded-3xl border border-dashed border-white/[0.14] bg-white/[0.015] p-6 transition-colors hover:border-sage-300/50 hover:bg-white/[0.04] sm:p-8"
    >
      <span aria-hidden="true" className="flex -space-x-3">
        {DEMO_SAMPLES.map(({ id, profile }) => (
          <span
            key={id}
            className="grid size-14 place-items-center rounded-full text-base font-semibold ring-4 ring-ink-900"
            style={{ backgroundColor: profile.accentColor, color: readableOn(profile.accentColor) }}
          >
            {initials(profile.fullName)}
          </span>
        ))}
      </span>
      <span className="mt-6 text-xl font-semibold leading-snug tracking-[-0.025em] text-ink-50">What do people see when they tap?</span>
      <span className="mt-2 text-[15px] leading-relaxed text-ink-200">Try the digital card with your own name and color.</span>
      <span className="mt-6 inline-flex items-center gap-2 text-[15px] font-medium text-sage-300 group-hover:text-sage-200">
        Try the demo <ArrowDownIcon weight="bold" className="size-4 transition-transform duration-300 ease-out-expo group-hover:translate-y-0.5" aria-hidden="true" />
      </span>
    </Link>
  );
}
