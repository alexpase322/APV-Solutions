import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DOC_KEYS, LANGS, SEO, SHORT_TITLES, getLegalDoc, normalizeDoc, otherDocs } from '../src/site/legal/legalDocs.js';

const heading = (prepared, num) => prepared.toc.find((h) => h.num === String(num))?.label;
const types = (prepared) => prepared.blocks.map((b) => b.type);

test('the return policy has its own address and anything unknown still shows the terms', () => {
  assert.equal(normalizeDoc('returns'), 'returns');
  assert.equal(normalizeDoc(' Returns '), 'returns');
  assert.equal(normalizeDoc('privacy'), 'privacy');
  assert.equal(normalizeDoc('other'), 'terms');
  assert.equal(normalizeDoc(null), 'terms');
});

test('each document offers the other two, starting with the next one', () => {
  assert.deepEqual(otherDocs('terms'), ['privacy', 'returns']);
  assert.deepEqual(otherDocs('privacy'), ['returns', 'terms']);
  assert.deepEqual(otherDocs('returns'), ['terms', 'privacy']);
});

test('every document is complete in both languages', () => {
  for (const doc of DOC_KEYS) {
    for (const lang of LANGS) {
      assert.ok(getLegalDoc(doc, lang).toc.length > 10, `${doc} ${lang}`);
      assert.ok(SEO[doc][lang].title && SEO[doc][lang].description && SHORT_TITLES[doc][lang], `${doc} ${lang}`);
      assert.equal(getLegalDoc(doc, lang).blocks.at(-1).type, 'lines', `${doc} ${lang} ends with the contact block`);
    }
  }
});

test('the return policy says the same, block by block, in English and Spanish', () => {
  const [en, es] = LANGS.map((lang) => getLegalDoc('returns', lang));
  assert.equal(en.toc.length, 16);
  assert.deepEqual(types(en), types(es));
  const shape = ({ blocks }) => blocks.map((b) => (b.items ?? b.lines ?? b.stats ?? b.rows ?? []).length);
  assert.deepEqual(shape(en), shape(es));
});

test('the sections the policy sends to are the right ones', () => {
  const en = getLegalDoc('returns', 'en');
  assert.equal(heading(en, 4), 'If You Change Your Mind');
  assert.equal(heading(en, 6), 'Damaged, Defective or Wrong Products');
  assert.equal(heading(en, 13), 'Orders Outside the United States');
});

test('the terms of the return policy', () => {
  const { blocks } = getLegalDoc('returns', 'en');
  assert.deepEqual(blocks.find((b) => b.type === 'stats').stats.map((s) => s.value), ['14 days', '30 days', '7 business days']);
  const table = blocks.find((b) => b.type === 'table');
  assert.deepEqual(table.head, ['Situation', 'What you get back', 'Original shipping', 'Return shipping']);
  assert.equal(table.rows.length, 4);
  assert.ok(table.rows.every((row) => row.length === table.head.length));
  assert.equal(blocks.find((b) => b.type === 'ol').items.length, 4);
});
