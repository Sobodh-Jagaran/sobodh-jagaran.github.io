# sobodh-jagaran.github.io

This repo is a small clean-URL SPA served by GitHub Pages. The header and footer stay mounted; only `<main id="view">` changes.

| URL | View | Job |
|---|---|---|
| `/` | `js/views/landing.js` | **Business landing page.** Sells website fixes and small business software. This is what you send customers. |
| `/services` | `js/views/services.js` | **Services.** The six services, their prices and WhatsApp CTAs. |
| `/about` | `js/views/about.js` | **CV view.** Data-driven profile, capabilities and NDA-safe experience summaries. |
| `/assets/sobodh_jagaran_resume.pdf` | PDF | The downloadable CV. Linked from `/about`. |
| `/social/` | Markdown | Marketing copy: WhatsApp, Facebook, Gumtree, LinkedIn, Instagram, TikTok. |

Views are static at runtime: they read the JSON in `content/`, which is the only place content is edited. The resume used to be the homepage; now it is one route, where it answers *"should I hire this person?"* without interrupting the customer page that answers *"can you fix my problem, what does it cost, and when?"*

---

## The services

| Service | Price |
|---|---|
| Emergency Fix | R650 per hour |
| One-Page Website | from R2,500, quoted first |
| Website Care Plan | from R2,500 per month, 4 hours of changes |
| Small Automation | R650 per hour |
| Data & Reporting | R650 per hour |
| Legacy System Rescue | R650 per hour |

Hourly pricing is the default, with an estimate before work starts. A set price is used only where the work is clearly defined.

---

## Where the prices live

`content/services.json` — one file. The card, the `wa.me` message pre-filled in its button, the CTA label and the `priceRange` in the structured data are all generated from it. Change it there, run `npm run build`, done.

**Price drift is guarded.** `social/*.md` quotes these prices by hand. `npm run check` fails if a catalogue contains a number that isn't in `services.json`, or if it omits an offer. It does not generate the copy — the ads need to read like a person wrote them — it only catches stale numbers. Run it after any price edit.

Adding or removing an offer needs no code change: edit the array. `js/views/services.js` renders whatever is in `content/services.json`; `css/tailwind.css` makes a partial last row span the grid. 

---

## Structure

```
/
├── index.html              <-- GENERATED. Do not edit. Served by GitHub Pages.
├── 404.html                <-- GENERATED copy of index.html for deep links.
├── content/                <-- the data you edit
│   ├── site.json           <-- identity, contact, hours, meta, WhatsApp messages
│   ├── services.json       <-- the six services: prices, bullets, CTA copy
│   └── resume.json         <-- CV data used by /about
├── html/
│   ├── shell.html          <-- SOURCE shell: header, footer, #view, build tokens.
├── js/views/               <-- route renderers
│   ├── landing.js
│   ├── services.js
│   ├── about.js
│   └── shared.js
├── js/
│   ├── app.js              <-- router + view switcher
│   ├── services/router.js
│   └── utils/dom.js
├── css/tailwind.css        <-- compiled Tailwind + brand/component CSS
├── scripts/
│   ├── check-prices.mjs    <-- price drift guard
│   └── publish.mjs         <-- copies dist/ shell + assets to repo root
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── assets/build/           <-- PUBLISHED hashed JS/CSS. Do not edit.
├── assets/                 <-- logo, photos, resume.pdf
├── sitemap.xml
├── robots.txt
└── social/                 <-- all marketing copy
```

---

## Why there is a build step but no framework

Vite is used as a bundler, not as an application framework. It compiles Tailwind, hashes the public JS/CSS, and emits a shell with the JSON-LD already in `<head>`. There is no React, no client-side state library and no runtime template compiler.

A visitor downloads the shell, one CSS file and one JS bundle. Authoring is a build concern and delivery is a static-file concern, so there is no database, sign-in or editor to run.

**Trade-off accepted:** the generated `index.html`, `404.html` and `assets/build/*` are committed rather than built by CI. GitHub Pages serves the repo root with no workflow, no secrets and no pipeline to break. The cost is that someone can edit generated output directly and lose it on the next publish. The banner on line 1 warns; it does not prevent. `dist/` stays gitignored.

---

## Editing the site

**Rule: never edit root `index.html`, root `404.html` or `assets/build/*`.** They are overwritten by `npm run publish`. The source shell is `html/shell.html`.

| What you want to change | Where |
|---|---|
| A price, a bullet point, CTA wording | `content/services.json` |
| Phone number, email, hours, page title, WhatsApp messages | `content/site.json` |
| CV summary, capabilities, jobs, contact panel | `content/resume.json` |
| Landing structure and copy | `js/views/landing.js` |
| Services page structure | `js/views/services.js` |
| About/CV page structure | `js/views/about.js` |
| Shared sections, cards, FAQ, contact CTA | `js/views/shared.js` |
| Header, footer, sticky CTA, meta tags | `html/shell.html` |
| Route matching and page titles | `js/services/router.js` |
| Brand/component CSS and Tailwind utilities | `css/tailwind.css` |
| Add or remove an offer | edit `content/services.json` — cards are generated |

Then:

```bash
npm run build    # Vite -> dist/
npm run check    # price drift guard
npm run publish  # dist/ -> root index.html, 404.html, assets/build/
```

`npm run build` fails loudly rather than shipping a broken page: an unresolved token, a missing `<!--@jsonld-->` marker, or a surviving `{{placeholder}}` exits non-zero. `npm run publish` refuses to copy output that has no generated banner, still has tokens, or has a `404.html` that differs from `index.html`.

**Do not invent testimonials.** There is no proof/review section in the SPA. Add one only when three real reviews exist.

The `ProfessionalService` JSON-LD block is generated at build time and lives in `<head>` in `html/shell.html`. Scrapers do not run JavaScript, so keep it there — never move it into a view. Keep the name, phone, address and hours in sync with your Google Business Profile.

**NDA rule:** `content/resume.json` describes scope and outcomes, not client names, internal project names or source code. The current experience copy is deliberately generic. Keep it that way.

---

## Running locally

```bash
npm install
npm run dev
# open http://127.0.0.1:5173/
# direct links: /services, /about
```

The dev server rewrites clean URLs to `html/shell.html`, so deep-link refresh behaves like production without generating root `index.html`.

Production check:

```bash
npm run build
npm run check
npm run publish
npm run preview
```



---

## Deployment

GitHub Pages serves the repo root on `main`. This is a **user site**, so the base is `/`, not `/sobodh-jagaran.github.io/`.

```bash
npm run build     # Vite -> dist/
npm run check     # price drift guard
npm run publish   # dist/ -> root index.html, 404.html, assets/build/
 git add index.html services.html work.html about.html 404.html assets/build content html js css scripts package.json README.md
git commit -m "Build clean-URL SPA"
git push
```

`dist/` is gitignored. Root `index.html` and `404.html` are generated and committed because Pages serves them directly. `404.html` exists for deep-link refresh on `/services` and `/about`; GitHub Pages has no rewrite rules.

Check afterwards:

1. `https://sobodh-jagaran.github.io/` — landing renders, no price cards
2. `https://sobodh-jagaran.github.io/services` — six service cards with correct prices and WhatsApp buttons
3. `https://sobodh-jagaran.github.io/about` — CV panels, NDA-safe experience, download link
4. Refresh each deep link and confirm it still renders (the `404.html` fallback)
5. In-app header nav, back and forward work without a full reload
7. `https://sobodh-jagaran.github.io/assets/sobodh_jagaran_resume.pdf` downloads
8. Submit `sitemap.xml` in Google Search Console

---

## Marketing

Start at `social/00-START-HERE.md`. It has the order of operations and a 7-day posting rhythm built around a 9–17 job.

The short version:

1. WhatsApp Business profile + first status post
2. Facebook Page + Marketplace listing
3. Gumtree ad
4. Google Business Profile (the highest-value free listing — most freelancers skip it)
5. LinkedIn post + 10 DMs to agencies

The first customer almost always comes from someone who already knows you. Do the 10 personal DMs before you do anything else.

---

## License

MIT — see below.

    Copyright (c) 2024 Sobodh Jagaran

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE.
