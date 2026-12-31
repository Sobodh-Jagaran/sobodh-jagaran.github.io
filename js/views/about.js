import site from '../../content/site.json';
import resume from '../../content/resume.json';
import { el, icon } from '../utils/dom.js';
import { waLink } from './shared.js';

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

const panel = (title, children) =>
  el('div', { class: 'about-block' }, [el('h2', {}, title), ...children]);

const summaryBlock = () =>
  el('div', { class: 'about-block about-intro' }, [
    el('img', { class: 'about-pic', src: '/assets/profile_pic_480.jpg', alt: site.name }),
    el('div', {}, [
      ...resume.summary.paragraphs.map((paragraph) =>
        el('p', { class: 'about-lead' }, richText(paragraph))
      ),
      el('a', {
        class: 'btn btn-ghost btn-sm',
        href: `/${site.cvPdf}`,
        target: '_blank',
        rel: 'noopener',
      }, 'Download resume'),
    ]),
  ]);

const skillsBlock = () =>
  el('div', { class: 'about-block about-caps' }, [
    el('h2', {}, resume.capabilities.title),
    el('div', { class: 'about-cards' }, resume.capabilities.items.map((item) =>
      el('div', { class: `about-card cap-${item.color}` }, [
        icon(item.icon),
        el('h3', {}, item.title),
        el('div', {}, item.skills.map((skill) =>
          el('span', { class: 'skill-chip' }, skill)
        )),
      ])
    )),
  ]);

const experienceBlock = () =>
  panel(resume.experience.title, [
    el('p', { class: 'about-note' }, resume.experience.intro_note),
    ...resume.experience.items.map((item) =>
      el('div', { class: 'about-role' }, [
        el('div', { class: 'about-role-head' }, [
          icon('briefcase'),
          el('h3', {}, item.title),
        ]),
        el('div', { class: 'role' }, item.target),
        bulletList(item.description),
        el('div', {}, item.tags.map((tag) =>
          el('span', { class: 'date-chip' }, tag)
        )),
      ])
    ),
  ]);

const band = (block) =>
  el('section', { class: 'about-band' }, [
    el('div', { class: 'wrap about-single' }, [block]),
  ]);

const closingCta = () =>
  el('section', { id: 'contact' }, [
    el('div', { class: 'wrap' }, [
      el('div', { class: 'contact-card' }, [
        el('h2', {}, 'Let’s work together.'),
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

export const renderAbout = () => [
  ...[summaryBlock, skillsBlock, experienceBlock].map((block) => band(block())),
  closingCta(),
];
