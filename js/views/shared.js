import services from '../../content/services.json';
import resume from '../../content/resume.json';
import { el, icon, link } from '../utils/dom.js';

export const waLink = (site, message) =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;

export const emailLink = (site) =>
  `mailto:${site.email}?subject=${encodeURIComponent(site.messages.emailSubject)}`;

export const sectionHead = (kicker, title, text, heading = 'h2') =>
  el('div', { class: 'section-head' }, [
    kicker ? el('div', { class: 'kicker' }, kicker) : null,
    el(heading, {}, title),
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
      sectionHead('How it works', 'Three simple steps'),
      el('div', { class: 'steps' }, [
        el('div', { class: 'step' }, [
          el('div', { class: 'num' }, '1'),
          el('h3', {}, 'Send the problem'),
          el('p', {}, 'A WhatsApp message or a screenshot is enough.'),
        ]),
        el('div', { class: 'step' }, [
          el('div', { class: 'num' }, '2'),
          el('h3', {}, 'Get an estimate'),
          el('p', {}, 'The likely hours, the cost and when it’ll be done.'),
        ]),
        el('div', { class: 'step' }, [
          el('div', { class: 'num' }, '3'),
          el('h3', {}, 'Pay for the time'),
          el('p', {}, 'You get the hours and what was done. Jobs over R1,000 need 50% upfront.'),
        ]),
      ]),
    ]),
  ]);

const faqItems = () => [
  {
    q: 'When do you work?',
    a: 'Evenings and weekends. We agree the timing before I start.',
  },
  {
    q: 'How do I pay?',
    a: 'EFT, SnapScan or cash. Jobs over R1,000 are 50% upfront, 50% on delivery.',
  },
  {
    q: 'Can you work on my existing website?',
    a: 'Yes. I’ll need access to the hosting or admin panel, and I take a backup first.',
  },
  {
    q: 'Will you sign an NDA?',
    a: 'Yes.',
  },
];

export const faqSection = () =>
  el('section', { id: 'faq' }, [
    el('div', { class: 'wrap' }, [
      sectionHead('Questions', 'Before you message me'),
      el('div', { class: 'faq' }, faqItems().map((item) =>
        el('details', {}, [
          el('summary', {}, item.q),
          el('p', {}, item.a),
        ])
      )),
    ]),
  ]);

const tryDemo = (demo, className) =>
  demo ? link(`/work#${demo}`, [icon('play'), 'Try the demo'], { class: className }) : null;

export const abilityGrid = (categories) =>
  el('div', { class: 'ability-grid' }, categories.map((category) =>
    el('div', { class: 'ability' }, [
      icon(category.icon),
      el('h3', {}, category.title),
      el('p', {}, category.text),
      el('p', { class: 'ability-examples' }, `For example: ${category.examples}.`),
      tryDemo(category.demo, 'try-demo try-card'),
    ])
  ));

const field = (label, control) =>
  el('label', { class: 'field' }, [el('span', {}, label), control]);

export const enquirySection = (site, className) => {
  const name = el('input', { type: 'text', name: 'name', required: '', autocomplete: 'name', placeholder: 'Your name' });
  const topic = el('select', { name: 'topic' }, [...services.categories.map((category) => category.title), 'Something else']
    .map((title) => el('option', {}, title)));
  const message = el('textarea', { name: 'message', rows: '5', required: '', placeholder: 'What is happening, and what would you like instead?' });
  const text = () => `Hi Sobodh, I'm ${name.value.trim()}.\nI need help with: ${topic.value}\n\n${message.value.trim()}`;

  const form = el('form', {
    class: 'enquiry',
    onsubmit: (event) => {
      event.preventDefault();
      window.open(waLink(site, text()), '_blank', 'noopener');
    },
  }, [
    el('div', { class: 'field-row' }, [
      field('Your name', name),
      field('What do you need?', topic),
    ]),
    field('Tell me about it', message),
    el('div', { class: 'enquiry-actions' }, [
      el('button', { type: 'submit', class: 'btn btn-primary' }, 'Send on WhatsApp'),
      el('button', {
        type: 'button',
        class: 'btn btn-ghost',
        onclick: () => {
          if (form.reportValidity()) window.location.href = `${emailLink(site)}&body=${encodeURIComponent(text())}`;
        },
      }, 'Send by email'),
    ]),
    el('p', { class: 'enquiry-note' }, 'This opens WhatsApp or your email with your message ready to send. This site stores nothing.'),
  ]);

  const detail = (name, content) => el('li', {}, [icon(name), content]);

  return el('section', { class: className, id: 'contact' }, [
    el('div', { class: 'wrap' }, [
      el('div', { class: 'enquiry-head' }, [
        el('h2', {}, 'Tell me what you need'),
        el('p', {}, 'A few lines is enough. I’ll reply with questions or a quote.'),
      ]),
      el('div', { class: 'enquiry-panel' }, [
        el('div', { class: 'enquiry-info' }, [
          el('h3', {}, 'Reach me directly'),
          el('ul', {}, [
            detail('phone', el('a', { href: `tel:${site.phoneTel}` }, site.phoneDisplay)),
            detail('mail', el('a', { href: `mailto:${site.email}` }, site.email)),
            detail('map-pin', el('span', {}, `${site.location}. ${site.serviceArea}.`)),
            detail('clock', el('span', {}, site.availability)),
          ]),
        ]),
        form,
      ]),
    ]),
  ]);
};

export const offerCard = (site, offer) => {
  const buttonClass = offer.variant === 'primary' ? 'btn-primary' : 'btn-ghost';
  const cardClass = offer.featured ? 'card featured' : 'card';

  return el('article', { class: cardClass, id: `offer-${offer.id}` }, [
    offer.badge ? el('span', { class: 'tag' }, offer.badge) : null,
    el('h3', {}, offer.title),
    el('div', { class: 'price' }, [
      offer.price,
      offer.unit ? el('small', {}, offer.unit) : null,
    ]),
    el('ul', {}, offer.bullets.map((bullet) =>
      el('li', {}, [icon('check'), bullet])
    )),
    el('a', {
      class: `btn ${buttonClass} btn-block`,
      href: waLink(site, offer.cta.message),
    }, offer.cta.label),
    tryDemo(offer.demo, 'try-demo'),
  ]);
};

export const offerGrid = (site, offers) =>
  el('div', { class: 'grid' }, offers.map((offer) => offerCard(site, offer)));

export const closingCta = (site) =>
  el('section', { id: 'contact' }, [
    el('div', { class: 'wrap' }, [
      el('div', { class: 'contact-card' }, [
        el('h2', {}, 'Let’s work together'),
        el('p', {}, resume.footer.message),
        el('div', { class: 'contact-actions' }, [
          el('a', {
            class: 'btn btn-primary',
            href: waLink(site, site.messages.contact),
          }, resume.footer.contactButton.text),
        ]),
      ]),
    ]),
  ]);
