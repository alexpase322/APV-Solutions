import { luminance } from '../../lib/nfc';

/**
 * Classes for what surrounds a card (its page, or the phone in the website demo).
 *
 * The card follows the client's theme, not the site's. <html class="apv-site"> sets light text, a dark
 * color-scheme and dark autofill colors globally, so pin what the card was designed against:
 * navy text + light controls on a light card, light text + dark controls at night, and the browser's own
 * autofill colors in the booking form.
 */
export const cardPageClass = (dark) =>
  `${dark ? 'dark' : ''} bg-[#F8F9FA] dark:bg-[#0b1119] text-[#263646] dark:text-gray-100 [color-scheme:light] dark:[color-scheme:dark] [&_:is(input,textarea):autofill]:[-webkit-text-fill-color:currentColor] [&_:is(input,textarea):autofill]:[caret-color:auto] [&_:is(input,textarea):autofill]:shadow-none`;

/** Accent of the booking section. Same rule as the card's main button: a very dark one is inverted at night. */
export const bookingAccent = (accentColor, dark) => {
  const accent = /^#[0-9a-f]{6}$/i.test(accentColor || '') ? accentColor : '#263646';
  return dark && luminance(accent) < 0.08 ? '#F3F4F6' : accent;
};
