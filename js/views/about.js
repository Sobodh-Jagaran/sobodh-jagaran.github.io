import site from '../../content/site.json';
import resume from '../../content/resume.json';
import { el, icon, link } from '../utils/dom.js';

/** Split **bold** markers into strong nodes without using innerHTML. */
const richText = (text) =>
  String(text)
    .split(/(\*\*[^*]+\*\*)/g)
    .filter(Boolean)
    .map((part) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return el('strong', { class: 'markdown-strong' }, part.slice(2, -2));
      }
      return part;
    });

const bulletList = (description) =>
  el('ul', { class: 'about-list' }, String(description)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => el('li', {}, [
      icon('check'),
      el('span', {}, richText(line.replace(/^\*\s*/, ''))),
    ])));

const hero = () =>
  el('div', { class: 'about-hero' }, [
    el('div', { class: 'wrap' }, [
      el('div', { class: 'kicker' }, 'About'),
      el('h1', {}, resume.hero.title),
      el('div', { class: 'about-sub' }, resume.hero.subtitle),
      el('p', { class: 'about-slogan' }, resume.hero.slogan),
      el('div', { class: 'hero-actions' }, [
        link('/services', 'See services & prices', { class: 'btn btn-primary' }),
        el('a', {
          class: 'btn btn-ghost',
          href: `/${site.cvPdf}`,
          target: '_blank',
          rel: 'noopener',
        }, 'Download CV'),
      ]),
    ]),
  ]);

const summaryPanel = () =>
  el('div', { class: 'about-panel' }, [
    el('h2', {}, resume.summary.title),
    ...resume.summary.paragraphs.map((paragraph) =>
      el('p', { class: 'about-lead' }, richText(paragraph))
    ),
  ]);

const capabilitiesPanel = () =>
  el('div', { class: 'about-panel' }, [
    el('h2', {}, resume.capabilities.title),
    ...resume.capabilities.items.map((item) =>
      el('div', { style: { marginBottom: '18px' } }, [
        el('h3', {}, item.title),
        el('div', {}, item.skills.map((skill) =>
          el('span', { class: 'skill-chip' }, skill)
        )),
      ])
    ),
  ]);

const experiencePanel = () =>
  el('div', { class: 'about-panel' }, [
    el('h2', {}, resume.experience.title),
    el('p', { class: 'about-lead' }, resume.experience.intro_note),
    ...resume.experience.items.map((item) =>
      el('div', { class: 'about-job' }, [
        el('h3', {}, item.title),
        el('div', { class: 'role' }, item.target),
        el('div', {}, item.tags.map((tag) =>
          el('span', { class: 'date-chip' }, tag)
        )),
        bulletList(item.description),
      ])
    ),
  ]);

const contactPanel = () =>
  el('div', { class: 'about-panel' }, [
    el('h2', {}, 'Contact'),
    el('p', { class: 'about-lead' }, `${site.location} — ${site.availability}, ${site.serviceArea}.`),
    el('p', {}, el('a', { href: `mailto:${site.email}` }, site.email)),
    el('p', {}, el('a', { href: `tel:${site.phoneTel}` }, site.phoneDisplay)),
    el('p', {}, el('a', {
      href: site.linkedin,
      target: '_blank',
      rel: 'noopener',
    }, 'LinkedIn')),
    el('p', {}, el('a', {
      href: `/${site.cvPdf}`,
      target: '_blank',
      rel: 'noopener',
    }, 'Download CV (PDF)')),
    link('/services', 'See services & prices →', { class: 'btn btn-ghost btn-sm' }),
  ]);

const body = () =>
  el('section', {}, [
    el('div', { class: 'wrap' }, [
      el('div', { class: 'about-grid' }, [
        el('div', {}, [
          summaryPanel(),
          capabilitiesPanel(),
          experiencePanel(),
        ]),
        el('div', {}, [
          contactPanel(),
        ]),
      ]),
    ]),
  ]);

const closingCta = () =>
  el('section', { id: 'contact' }, [
    el('div', { class: 'wrap' }, [
      el('div', { class: 'contact-card' }, [
        el('div', { class: 'kicker' }, resume.footer.cta),
        el('h2', {}, 'Let’s work together.'),
        el('p', {}, resume.footer.message),
        el('div', { class: 'contact-actions' }, [
          el('a', {
            class: 'btn btn-primary',
            href: resume.footer.contactButton.href,
          }, resume.footer.contactButton.text),
          link('/services', 'See services & prices', { class: 'btn btn-ghost' }),
        ]),
      ]),
    ]),
  ]);

export const renderAbout = () => [
  hero(),
  body(),
  closingCta(),
];
