/**
 * Data and rules of the card demo in the shop. No imports, so it can be tested on its own (tests/cardDemo.test.js).
 * People and businesses are made up: 555-01xx phone numbers and example.com are reserved for that.
 */

const TIMEZONE = 'America/New_York';

export const DEMO_SAMPLES = [
  {
    id: 'realtor',
    label: 'Real estate',
    profile: {
      fullName: 'Alex Rivera',
      jobTitle: 'Realtor',
      company: 'Tampa Bay Homes',
      bio: 'Helping families buy and sell homes across Tampa Bay. Bilingual English / Español.',
      accentColor: '#1F4E79',
      theme: 'light',
      linkStyle: 'accent',
      tags: ['Bilingual', 'First-time buyers'],
      phone: '+1 (813) 555-0142',
      whatsapp: '+1 (813) 555-0142',
      email: 'alex@example.com',
      website: 'https://example.com',
      address: 'Tampa, Florida',
      socials: [
        { platform: 'instagram', label: 'See my latest homes', url: 'https://www.instagram.com/' },
        { platform: 'tiktok', label: 'Home tours on TikTok', url: 'https://www.tiktok.com/' },
      ],
      links: [{ label: 'What is my home worth?', kind: 'link', url: 'https://example.com/value' }],
    },
    booking: { title: 'Home showing', duration: 45, timezone: TIMEZONE, locationType: 'in_person', description: 'Pick a day and I will meet you at the property.' },
  },
  {
    id: 'restaurant',
    label: 'Restaurant',
    profile: {
      fullName: 'Brasa Lime Kitchen',
      jobTitle: 'Latin restaurant',
      company: 'Open daily, 11 AM to 10 PM',
      bio: 'Wood-fired Latin food and fresh cocktails. Reserve a table or order from your phone.',
      accentColor: '#E4B34C',
      theme: 'dark',
      linkStyle: 'brand',
      tags: ['Takeout', 'Live music on Fridays'],
      phone: '+1 (813) 555-0167',
      whatsapp: '+1 (813) 555-0167',
      email: 'hello@example.com',
      website: 'https://example.com',
      address: 'Tampa, Florida',
      socials: [
        { platform: 'instagram', label: "Today's specials", url: 'https://www.instagram.com/' },
        { platform: 'facebook', label: 'Events on Facebook', url: 'https://www.facebook.com/' },
      ],
      links: [
        { label: 'See the menu', kind: 'link', url: 'https://example.com/menu' },
        { label: 'Order delivery', kind: 'link', url: 'https://example.com/order' },
      ],
    },
    booking: { title: 'Table reservation', duration: 90, timezone: TIMEZONE, locationType: 'in_person', description: 'Tell us how many you are in the note.' },
  },
  {
    id: 'consultant',
    label: 'Consultant',
    profile: {
      fullName: 'Morgan Lee',
      jobTitle: 'Business consultant',
      company: 'Lee Advisory',
      bio: 'I help small companies organize their numbers and grow without chaos.',
      accentColor: '#5B3F8C',
      theme: 'light',
      linkStyle: 'accent',
      tags: ['Finance', 'Operations', 'Strategy'],
      phone: '+1 (813) 555-0118',
      whatsapp: '',
      email: 'morgan@example.com',
      website: 'https://example.com',
      address: '',
      socials: [
        { platform: 'linkedin', label: 'Connect on LinkedIn', url: 'https://www.linkedin.com/' },
        { platform: 'youtube', label: 'Free classes on YouTube', url: 'https://www.youtube.com/' },
      ],
      links: [{ label: 'Download my services guide', kind: 'link', url: 'https://example.com/guide' }],
    },
    booking: { title: 'Free intro call', duration: 30, timezone: TIMEZONE, locationType: 'video', description: 'Thirty minutes to talk about your business.' },
  },
];

/** Already written in the booking form, so nobody needs to type real data to try it. */
export const DEMO_VISITOR = { name: 'Jamie Visitor', email: 'jamie@example.com' };

/** The sample with what the visitor typed. With their own name or title, the sample company no longer fits. */
export function customize({ profile }, { name, title, color }) {
  const fullName = name.trim();
  const jobTitle = title.trim();
  return {
    ...profile,
    fullName: fullName || profile.fullName,
    jobTitle: jobTitle || profile.jobTitle,
    company: fullName || jobTitle ? '' : profile.company,
    accentColor: color || profile.accentColor,
  };
}

/** What a link does on a real card: "opens a WhatsApp chat". */
export function describeAction(href, label) {
  if (href.startsWith('tel:')) return `calls ${href.slice(4)}`;
  if (href.startsWith('mailto:')) return `starts an email to ${href.slice(7)}`;
  if (href.startsWith('https://wa.me/')) return 'opens a WhatsApp chat';
  if (href.startsWith('https://www.google.com/maps')) return 'opens the address in Maps';
  if (href.startsWith('https://calendar.google.com')) return 'adds the appointment to Google Calendar';
  if (label === 'View or cancel') return 'opens the page to see or cancel the appointment';
  if (label === 'Website') return 'opens the website';
  return `opens “${label}”`;
}

const DAYS_SHOWN = 12;
const HOURS = ['14:00', '15:00', '16:00', '18:00', '19:00', '20:00']; // UTC: morning and afternoon in Florida
const DAY = 24 * 60 * 60 * 1000;

/** Stands in for the booking API in BookingWidget: same answers, but nothing leaves the page. */
export const demoBooking = ({ profile, booking }, now = new Date()) => ({
  availability: async () => ({
    days: Array.from({ length: DAYS_SHOWN }, (_, i) => {
      const day = new Date(now.getTime() + (i + 1) * DAY);
      const date = day.toISOString().slice(0, 10);
      const weekend = [0, 6].includes(day.getUTCDay());
      return { date, slots: weekend ? [] : HOURS.map((hour) => ({ start: `${date}T${hour}:00.000Z` })) };
    }),
  }),
  book: async ({ start }) => ({
    appointment: {
      start,
      end: new Date(new Date(start).getTime() + booking.duration * 60000).toISOString(),
      title: booking.title,
      timezone: booking.timezone,
      locationType: booking.locationType,
      locationDetails: '',
    },
    ownerName: profile.fullName,
    contactEmail: profile.email,
    manageUrl: '#',
    emailSent: false,
    notice: 'This was a test. On a real card, both of you get an email with the confirmation.',
  }),
});
