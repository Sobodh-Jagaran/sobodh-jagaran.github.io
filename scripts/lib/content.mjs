import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

/** Every generated shell carries this marker so nobody edits the output. */
export const GENERATED_BANNER =
  '<!-- GENERATED FILE — do not edit. Source: src/shell.html + content/*.json. Rebuild: npm run build; publish: npm run publish -->';

export const read = (p) => readFileSync(resolve(ROOT, p), 'utf8');
export const readJSON = (p) => JSON.parse(read(p));

/**
 * Escape everything that goes into HTML text or an attribute.
 * Applied to own data too — one ampersand in a business name breaks markup.
 */
export const esc = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export const waLink = (whatsapp, message) =>
  `https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`;

/** The two content files that drive the public site. */
export function loadContent() {
  const site = readJSON('content/site.json');
  const { offers } = readJSON('content/services.json');

  if (!Array.isArray(offers) || offers.length === 0) {
    throw new Error('content/services.json has no offers');
  }
  return { site, offers };
}

/** Values inserted verbatim: pre-encoded URLs and HTML fragments. */
export function rawTokens(site) {
  return {
    'wa.header': waLink(site.whatsapp, site.messages.header),
    'wa.hero': waLink(site.whatsapp, site.messages.hero),
    'wa.contact': waLink(site.whatsapp, site.messages.contact),
    emailSubject: encodeURIComponent(site.messages.emailSubject),
  };
}

/**
 * Replace {{dotted.path}} tokens. Fails loudly: an unresolved token is a bug,
 * never a silent literal in the shipped page.
 */
export function applyTokens(html, scope, raw = {}) {
  const get = (obj, path) =>
    path.split('.').reduce((acc, key) => (acc == null ? undefined : acc[key]), obj);

  const missing = new Set();

  const out = html.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (match, path) => {
    if (path in raw) return raw[path];
    const value = get(scope, path);
    if (value === undefined || value === null) {
      missing.add(match);
      return match;
    }
    return esc(value);
  });

  if (missing.size) throw new Error(`Unresolved tokens: ${[...missing].join(', ')}`);
  if (/\{\{/.test(out)) throw new Error('Placeholder syntax survived rendering');

  return out;
}

/** The JSON-LD block. Derived, never hand-written. */
export function buildJsonLd(site, offers) {
  const prices = offers.map((o) => o.priceValue).filter((n) => typeof n === 'number');
  const priceRange = prices.length
    ? `R${Math.min(...prices)} - R${Math.max(...prices)}`
    : undefined;

  const data = {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: `${site.name} — Software & Website Services`,
    description:
      'Website repairs, maintenance and small business software. ' +
      'Over a decade of full-stack development in C#, .NET, Java, PHP/Laravel, Angular and React.',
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

  return `<script type="application/ld+json">\n${JSON.stringify(data, null, 2)}\n</script>`;
}

export function pageHtml(shell, site, route) {
  const page = site.pages[route];
  const title = esc(page.title);
  const description = esc(page.description);
  const url = esc(new URL(route, site.url).href);
  const swaps = [
    [/<title>[^<]*<\/title>/, `<title>${title}</title>`],
    [/(<meta name="description" content=")[^"]*/, `$1${description}`],
    [/(<link rel="canonical" href=")[^"]*/, `$1${url}`],
    [/(<meta property="og:title" content=")[^"]*/, `$1${title}`],
    [/(<meta property="og:description" content=")[^"]*/, `$1${description}`],
    [/(<meta property="og:url" content=")[^"]*/, `$1${url}`],
  ];
  return swaps.reduce((html, [pattern, value]) => {
    if (!pattern.test(html)) throw new Error(`Shell is missing ${pattern}`);
    return html.replace(pattern, value);
  }, shell);
}
