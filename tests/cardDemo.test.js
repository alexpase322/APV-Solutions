import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEMO_SAMPLES, customize, demoBooking, describeAction } from '../src/site/shop/demo.js';

const realtor = DEMO_SAMPLES[0];

test('three samples, with contact details that belong to nobody', () => {
  assert.deepEqual(DEMO_SAMPLES.map((s) => s.id), ['realtor', 'restaurant', 'consultant']);
  for (const { profile } of DEMO_SAMPLES) {
    assert.match(profile.phone, /555-01\d\d$/); // numbers reserved for fiction
    assert.match(profile.email, /@example\.com$/);
    assert.match(profile.website, /^https:\/\/example\.com/);
  }
});

test('without typing anything the sample is shown as it is', () => {
  assert.deepEqual(customize(realtor, { name: '', title: '  ', color: '' }), realtor.profile);
});

test('the visitor sees their own name, title and color, without the sample company', () => {
  const card = customize(realtor, { name: ' Ana Ruiz ', title: 'Dentist', color: '#7A2E3A' });
  assert.equal(card.fullName, 'Ana Ruiz');
  assert.equal(card.jobTitle, 'Dentist');
  assert.equal(card.company, '');
  assert.equal(card.accentColor, '#7A2E3A');
  assert.equal(card.bio, realtor.profile.bio);
});

test('changing only the color keeps the sample person', () => {
  const card = customize(realtor, { name: '', title: '', color: '#111827' });
  assert.equal(card.fullName, realtor.profile.fullName);
  assert.equal(card.company, realtor.profile.company);
});

test('every link explains what it does on a real card', () => {
  assert.equal(describeAction('tel:+18135550142', 'Call'), 'calls +18135550142');
  assert.equal(describeAction('mailto:alex@example.com', 'Email'), 'starts an email to alex@example.com');
  assert.equal(describeAction('https://wa.me/18135550142', 'WhatsApp'), 'opens a WhatsApp chat');
  assert.equal(describeAction('https://www.google.com/maps/search/?api=1&query=x', 'Tampa'), 'opens the address in Maps');
  assert.equal(describeAction('https://calendar.google.com/calendar/render?x', 'Add'), 'adds the appointment to Google Calendar');
  assert.equal(describeAction('https://example.com/', 'Website'), 'opens the website');
  assert.equal(describeAction('https://example.com/menu', 'See the menu'), 'opens “See the menu”');
});

test('test appointments: only future weekdays, and booking stays in the page', async () => {
  const friday = new Date('2027-01-08T15:00:00Z');
  const service = demoBooking(realtor, friday);
  const { days } = await service.availability();
  assert.equal(days[0].date, '2027-01-09');
  assert.equal(days[0].slots.length, 0, 'saturday');
  assert.equal(days[1].slots.length, 0, 'sunday');
  assert.ok(days[2].slots.length > 0, 'monday');
  assert.ok(days.length < 14, 'fewer than a page of the real calendar, so it does not offer more days');

  const { start } = days[2].slots[0];
  const { appointment, ownerName, emailSent, notice } = await service.book({ start });
  assert.ok(!emailSent, 'the demo sends nothing, so it must not say that it did');
  assert.match(notice, /on a real card/i);
  assert.equal(ownerName, realtor.profile.fullName);
  assert.equal(new Date(appointment.end) - new Date(start), realtor.booking.duration * 60000);
  assert.equal(appointment.title, realtor.booking.title);
});
