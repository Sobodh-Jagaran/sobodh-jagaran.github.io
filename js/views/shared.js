import { el, icon, link } from '../utils/dom.js';

export const waLink = (site, message) =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;

export const emailLink = (site) =>
  `mailto:${site.email}?subject=${encodeURIComponent(site.messages.emailSubject)}`;

export const sectionHead = (kicker, title, text) =>
  el('div', { class: 'section-head' }, [
    el('div', { class: 'kicker' }, kicker),
    el('h2', {}, title),
    text ? el('p', {}, text) : null,
  ]);

export const trustBar = (site) =>
  el('div', { class: 'trust' }, site.trust.map((item) =>
    el('span', {}, [icon('check'), item])
  ));

export const processSection = () =>
  el('section', {
    id: 'process',
    style: { background: 'linear-gradient(180deg,transparent,rgba(59,130,246,.045),transparent)' },
  }, [
    el('div', { class: 'wrap' }, [
      sectionHead('How it works', 'Three steps. No meetings.'),
      el('div', { class: 'steps' }, [
        el('div', { class: 'step' }, [
          el('div', { class: 'num' }, '1'),
          el('h3', {}, 'Send the problem'),
          el('p', {}, 'WhatsApp me what’s broken — a screenshot, the URL, or just a description. Two minutes of your time.'),
        ]),
        el('div', { class: 'step' }, [
          el('div', { class: 'num' }, '2'),
          el('h3', {}, 'Get a quote'),
          el('p', {}, 'Same day. The price, what’s included, and when it’ll be done. No obligation to accept.'),
        ]),
        el('div', { class: 'step' }, [
          el('div', { class: 'num' }, '3'),
          el('h3', {}, 'Pay when it works'),
          el('p', {}, 'I work evenings and weekends and deliver by the time we agreed. You test it, then pay; only jobs over R1,000 need 50% upfront.'),
        ]),
      ]),
    ]),
  ]);

export const whySection = (site) =>
  el('section', { id: 'why' }, [
    el('div', { class: 'wrap' }, [
      sectionHead('Why me', 'Not a reseller. Not a template.', 'You are talking to the person who does the work.'),
      el('div', { class: 'why' }, [
        el('div', { class: 'why-item' }, [
          icon('layers'),
          el('div', {}, [
            el('h3', {}, '10+ years in production'),
            el('p', {}, 'Enterprise, e-commerce, hardware integration and financial-crime systems. I’ve been paged at 2am; I know what “working” means.'),
          ]),
        ]),
        el('div', { class: 'why-item' }, [
          icon('wrench'),
          el('div', {}, [
            el('h3', {}, 'I fix old code, not just new'),
            el('p', {}, 'Legacy PHP, .NET Framework and WordPress installs are where problems hide. Reading old code and changing it without breaking the business is my day job.'),
          ]),
        ]),
        el('div', { class: 'why-item' }, [
          icon('credit-card'),
          el('div', {}, [
            el('h3', {}, 'Quote in writing'),
            el('p', {}, 'The number is agreed on WhatsApp before I open an editor. No hourly surprises, no scope creep billed back to you.'),
          ]),
        ]),
        el('div', { class: 'why-item' }, [
          icon('clock'),
          el('div', {}, [
            el('h3', {}, 'Evening and weekend slots'),
            el('p', {}, 'Your site doesn’t break at 10am on a Tuesday. Neither does my schedule — I work after hours and agree the timing with you before I start.'),
          ]),
        ]),
      ]),
      el('div', { class: 'creds' }, [
        el('p', {}, [
          el('strong', {}, 'Want the technical detail? '),
          'My career history, stack and NDA-safe experience summaries are on the About page.',
        ]),
        link('/about', 'More about me →', { class: 'btn btn-ghost btn-sm' }),
      ]),
    ]),
  ]);

const faqItems = (site) => [
  {
    q: 'Do you only work after hours?',
    a: 'I take evening and weekend slots, which is exactly when most business owners are free to talk. Quotes come back the same day and I give you a delivery time with the quote. If something is urgent during the day, message me and I’ll tell you honestly whether I can get to it.',
  },
  {
    q: 'What if you can’t fix it?',
    a: 'You don’t pay. If I diagnose the problem and it’s outside what I quoted — a dead hosting provider, a platform that has to fix it — I tell you before I spend your money and you owe nothing for the diagnosis.',
  },
  {
    q: 'How do I pay?',
    a: 'EFT, SnapScan or cash. Jobs over R1,000 are 50% upfront, 50% on delivery. I send a written quote and invoice on WhatsApp so there’s a record for both of us.',
  },
  {
    q: 'Can you work on my existing website?',
    a: 'Yes — that’s most of what I do. WordPress, Laravel, .NET, plain HTML, Angular, React. I’ll need access to the hosting or admin panel, and I take a backup before I touch anything.',
  },
  {
    q: 'Will you sign an NDA?',
    a: 'Yes. Send yours, or I’ll sign a simple one-page mutual NDA.',
  },
  {
    q: 'Do you build new websites from scratch?',
    a: 'Yes, from R2,500 for a one-page site. Anything bigger — e-commerce, booking systems, portals — gets a proper written scope and quote first.',
  },
  {
    q: 'Where are you based?',
    a: `${site.locality}, ${site.region}. I work remotely anywhere in South Africa, and in person around PMB and Durban by arrangement.`,
  },
];

export const faqSection = (site) =>
  el('section', { id: 'faq' }, [
    el('div', { class: 'wrap' }, [
      sectionHead('Questions', 'Before you message me'),
      el('div', { class: 'faq' }, faqItems(site).map((item) =>
        el('details', {}, [
          el('summary', {}, item.q),
          el('p', {}, item.a),
        ])
      )),
    ]),
  ]);

export const contactSection = (site) =>
  el('section', { id: 'contact' }, [
    el('div', { class: 'wrap' }, [
      el('div', { class: 'contact-card' }, [
        el('div', { class: 'kicker' }, 'Let’s fix it'),
        el('h2', {}, 'Send me the problem. I’ll send you a price today.'),
        el('p', {}, 'One message is enough. A screenshot, the URL, or one sentence about what’s wrong. No forms, no call centre, no sales pitch.'),
        el('div', { class: 'contact-actions' }, [
          el('a', {
            class: 'btn btn-primary',
            href: waLink(site, site.messages.contact),
          }, `WhatsApp ${site.phoneDisplay}`),
          el('a', { class: 'btn btn-ghost', href: emailLink(site) }, 'Email me'),
        ]),
        el('div', { class: 'contact-meta' }, [
          el('span', {}, site.location),
          el('span', {}, site.availability),
          el('span', {}, site.serviceArea),
        ]),
      ]),
    ]),
  ]);

export const offerCard = (site, offer) => {
  const buttonClass = offer.variant === 'primary' ? 'btn-primary' : 'btn-ghost';
  const cardClass = offer.featured ? 'card featured' : 'card';

  return el('article', { class: cardClass, id: `offer-${offer.id}` }, [
    offer.badge ? el('span', { class: 'tag' }, offer.badge) : null,
    el('h3', {}, offer.title),
    el('div', { class: 'price' }, [
      offer.price,
      el('small', {}, offer.unit),
    ]),
    el('ul', {}, offer.bullets.map((bullet) =>
      el('li', {}, [icon('check'), bullet])
    )),
    el('a', {
      class: `btn ${buttonClass} btn-block`,
      href: waLink(site, offer.cta.message),
    }, offer.cta.label),
  ]);
};

export const offerGrid = (site, offers) =>
  el('div', { class: 'grid' }, offers.map((offer) => offerCard(site, offer)));
