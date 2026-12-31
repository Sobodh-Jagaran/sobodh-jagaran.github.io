#!/usr/bin/env node
/**
 * Price drift guard.
 *
 *   content/services.json is the source of truth.
 *   social/*.md quotes the prices by hand.
 *
 * This does not generate the marketing copy (it is prose, it needs to read like
 * a person wrote it). It only fails when a number in a catalogue is not a
 * number that exists in services.json — which is what a stale price looks like
 * from the outside.
 *
 * Run: npm run check
 */

import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(resolve(ROOT, p), 'utf8');

/** Files that are meant to quote the whole ladder. */
const CATALOGUES = [
  'social/00-START-HERE.md',
  'social/01-whatsapp.md',
  'social/02-facebook.md',
  'social/03-gumtree.md',
  'README.md',
];

/**
 * Amounts that are legitimately not offer prices. Each needs a reason, because
 * an unexplained number here is how a stale price hides.
 */
const ALLOWED = new Map([
  [1000, 'the "50% upfront on jobs over R1,000" rule'],
  [100, 'cost of a local print classified'],
  [300, 'cost of a local print classified'],
  [15000, 'rhetorical "No R15 000 agency retainer" contrast, not an offer'],
]);

const { offers, hourlyRate } = JSON.parse(read('content/services.json'));
const offerPrices = new Set([hourlyRate, ...offers.map((o) => o.priceValue)]);

let failures = 0;
const fail = (msg) => {
  console.error(`  ✗ ${msg}`);
  failures++;
};

for (const file of CATALOGUES) {
  const text = read(file);
  const lines = text.split('\n');

  // "R1 200", "R1,200", "R1200" -> 1200
  const found = new Set();
  lines.forEach((line, i) => {
    // \d{1,3}(?:sep\d{3})* handles "R1 200" and "R1,200".
    // The plain \d+ fallback handles "R15000". The negative lookahead stops
    // "R450, 48h" being swallowed as R45048.
    for (const match of line.matchAll(/\bR\s?(\d{1,3}(?:[\s,]\d{3})*|\d+)(?!\d)/g)) {
      const value = Number(match[1].replace(/[\s,]/g, ''));
      if (!Number.isFinite(value)) continue;
      found.add(value);
      if (offerPrices.has(value) || ALLOWED.has(value)) continue;
      fail(`${file}:${i + 1} quotes R${value} — not an offer price and not on the allowlist`);
    }
  });

  // Coverage: a catalogue that lists prices should list all of them.
  const missing = offers.filter((o) => !found.has(o.priceValue));
  for (const offer of missing) {
    fail(`${file} never mentions ${offer.title} (R${offer.priceValue})`);
  }
}

if (failures) {
  console.error(`\n✗ ${failures} price drift issue(s). Fix the copy, or update content/services.json.`);
  process.exit(1);
}

console.log(`✓ prices consistent — ${offers.length} offers, ${CATALOGUES.length} files`);
