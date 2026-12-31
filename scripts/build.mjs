#!/usr/bin/env node
/**
 * Build the services landing page.
 *
 *   content/site.json + content/services.json + html/page.html  ->  index.html
 *
 * Zero dependencies. Node only.
 *
 * WHY A BUILD STEP AT ALL
 *   The page must ship as static HTML (first paint on mobile data), but the
 *   content must live in one place (prices appear in cards, in WhatsApp
 *   message payloads, and in social copy). Generating at build time gives
 *   both: a single source of truth, and an output with no runtime cost.
 *
 * WHY IT FAILS LOUDLY
 *   A silent miss is worse than a crash. If a token has no value, or a
 *   placeholder survives, the build exits non-zero. Better to fail here than
 *   to ship a page with "{{site.phone}}" rendered as literal text.
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(resolve(ROOT, p), 'utf8');
const readJSON = (p) => JSON.parse(read(p));

/* ---------------------------------------------------------------- helpers */

const esc = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/** Resolve "site.messages.header" against an object. */
const getPath = (obj, path) =>
  path.split('.').reduce((acc, key) => (acc == null ? undefined : acc[key]), obj);

const waLink = (whatsapp, message) =>
  `https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`;

/* ------------------------------------------------------------------ load */

const site = readJSON('content/site.json');
const { offers } = readJSON('content/services.json');
const template = read('html/page.html');

if (!Array.isArray(offers) || offers.length === 0) {
  console.error('✗ content/services.json has no offers');
  process.exit(1);
}

const year = new Date().getFullYear();
const scope = { site: { ...site, year } };

/* ------------------------------------------------------------ offer cards */

const CHECK =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';

const renderOffer = (offer) => {
  const btnClass = offer.variant === 'primary' ? 'btn-primary' : 'btn-ghost';
  const href = waLink(site.whatsapp, offer.cta.message);

  const bullets = offer.bullets
    .map((b) => `          <li>${CHECK}${esc(b)}</li>`)
    .join('\n');

  const badge = offer.badge
    ? `\n        <span class="tag">${esc(offer.badge)}</span>`
    : '';

  return `      <article class="card${offer.featured ? ' featured' : ''}" id="offer-${esc(offer.id)}">${badge}
        <h3>${esc(offer.title)}</h3>
        <div class="price">${esc(offer.price)}<small>${esc(offer.unit)}</small></div>
        <ul>
${bullets}
        </ul>
        <a class="btn ${btnClass} btn-block" href="${href}">${esc(offer.cta.label)}</a>
      </article>`;
};

const offersHTML = offers.map(renderOffer).join('\n\n');

/* -------------------------------------------------------------- trust bar */

const trustHTML = site.trust
  .map((t) => `      <span>${CHECK}${esc(t)}</span>`)
  .join('\n');

/* ------------------------------------------------------------- structured */

const prices = offers.map((o) => o.priceValue).filter((n) => typeof n === 'number');
const priceRange = prices.length
  ? `R${Math.min(...prices)} - R${Math.max(...prices)}`
  : undefined;

const jsonld = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  name: `${site.name} — Software & Website Services`,
  description:
    'Fixed-price website repairs, maintenance and small business automation. ' +
    '10+ years of full-stack development experience in C#, .NET, Java, PHP/Laravel, Angular and React.',
  url: site.url,
  telephone: site.phoneTel,
  email: site.email,
  ...(priceRange && { priceRange }),
  address: {
    '@type': 'PostalAddress',
    addressLocality: site.locality,
    addressRegion: site.region,
    addressCountry: site.country,
  },
  areaServed: { '@type': 'Country', name: 'South Africa' },
  founder: { '@type': 'Person', name: site.name, jobTitle: site.role },
  knowsAbout: site.knowsAbout,
  openingHoursSpecification: site.hours.map((h) => ({
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: h.days,
    opens: h.opens,
    closes: h.closes,
  })),
};

const jsonldHTML = `<script type="application/ld+json">
${JSON.stringify(jsonld, null, 2)}
</script>`;

/* ------------------------------------------------------------- token maps */

// Raw HTML / pre-encoded values — inserted verbatim.
const raw = {
  trust: trustHTML,
  jsonld: jsonldHTML,
  'wa.header': waLink(site.whatsapp, site.messages.header),
  'wa.hero': waLink(site.whatsapp, site.messages.hero),
  'wa.contact': waLink(site.whatsapp, site.messages.contact),
  emailSubject: encodeURIComponent(site.messages.emailSubject),
};

/* --------------------------------------------------------------- render */

let html = template;

// 1. Replace the offers marker — its own line stays for indentation.
if (!html.includes('<!--@offers-->')) {
    console.error('✗ html/page.html is missing the <!--@offers--> marker');
  process.exit(1);
}
html = html.replace('<!--@offers-->', offersHTML);

// 2. Replace {{tokens}} in a single pass.
const missing = new Set();
html = html.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (match, path) => {
  if (path in raw) return raw[path];
  if (path.startsWith('wa.')) {
    missing.add(match);
    return match;
  }
  const value = getPath(scope, path);
  if (value === undefined || value === null) {
    missing.add(match);
    return match;
  }
  return esc(value);
});

if (missing.size) {
  console.error(`✗ Unresolved tokens: ${[...missing].join(', ')}`);
  process.exit(1);
}

// 3. Belt and braces — nothing placeholder-shaped survives.
//    Matches "{{" only, not CSS closing braces.
if (/\{\{/.test(html)) {
  console.error('✗ Placeholder syntax survived rendering');
  process.exit(1);
}

/* ----------------------------------------------------------------- write */

const banner = `<!-- GENERATED FILE — do not edit. Source: content/*.json + src/page.html. Rebuild: npm run build -->\n`;

writeFileSync(resolve(ROOT, 'index.html'), banner + html, 'utf8');

const bytes = Buffer.byteLength(banner + html, 'utf8');
console.log(`✓ index.html written — ${offers.length} offers, ${(bytes / 1024).toFixed(1)} KB`);
