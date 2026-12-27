/** Labels for the reviews panel (keep in sync with the backend: src/config/reviews.js). */
export const REVIEW_FILTERS = [
  { id: 'pending', label: 'To approve' },
  { id: 'published', label: 'Published' },
  { id: 'hidden', label: 'Hidden' },
  { id: 'invited', label: 'Not answered' },
];

/** The only reasons to hide a review. A low rating is not one of them (US consumer review rules). */
export const HIDE_REASONS = {
  spam: 'Spam or advertising',
  offensive: 'Insults or offensive language',
  private_info: 'Shows private data',
  not_customer: 'Not from a customer',
  customer_request: 'The customer asked to remove it',
};

/** WhatsApp chat (you choose the contact) with the invitation already written, in English like the emails. */
export const reviewWhatsappHref = ({ name, about, url }) => {
  const first = name.trim().split(/\s+/)[0];
  const text = `Hi ${first}! How is it going with your ${about}? Good or bad, we'd love your honest opinion: ${url}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
};
