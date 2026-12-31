import site from '../../content/site.json';
import resume from '../../content/resume.json';
import { el, icon, link } from '../utils/dom.js';
import { network } from '../utils/network.js';
import { emailLink, trustBar, waLink } from './shared.js';

const intro = () =>
  el('div', { class: 'profile' }, [
    el('div', { class: 'wrap profile-inner' }, [
      el('img', { class: 'profile-photo', src: '/assets/profile_pic.png', alt: site.name }),
      el('div', {}, [
        el('div', { class: 'profile-name' }, resume.hero.title),
        el('div', { class: 'profile-role' }, resume.hero.subtitle),
        el('h1', {}, [
          'Don’t just write code. ',
          el('span', { class: 'accent' }, 'Architect reliability.'),
        ]),
        el('p', { class: 'profile-context' },
          'I design, build and fix software your business can depend on across web, databases and connected hardware.'),
        trustBar(site),
        el('div', { class: 'profile-actions' }, [
          el('a', {
            class: 'btn btn-primary',
            href: waLink(site, site.messages.hero),
          }, 'Message me on WhatsApp'),
          link('/services', 'View services', { class: 'btn btn-ghost' }),
        ]),
      ]),
      el('img', {
        class: 'profile-art',
        src: '/assets/hero-system.svg',
        alt: 'A website, a database and a device connected, with data flowing between them',
      }),
    ]),
  ]);

const capabilities = [
  ['monitor-smartphone', 'Web & apps',
    'Websites, desktop programs and mobile apps built around the way you work.',
    'Online shops, booking sites, internal tools, staff apps'],
  ['plug', 'Integrations',
    'Your systems connected, so you stop typing the same data twice.',
    'Payment gateways, accounting and CRM links, REST APIs'],
  ['database', 'Data & reports',
    'Messy records cleaned up into reports you can trust.',
    'Sales reports, dashboards, imports, data clean-up'],
  ['cpu', 'Hardware & IoT',
    'Sensors and devices linked to your software, so faults show early.',
    'Device monitoring, counters, controllers, serial and network devices'],
  ['refresh-cw', 'Legacy upgrades',
    'Old systems made stable in safe steps, without a big rewrite.',
    'Slow or crashing programs, old code nobody wants to touch'],
  ['bot', 'Automation',
    'Routine admin, testing and updates done the same way every time.',
    'Scheduled jobs, file processing, automated tests, safe updates'],
];

const abilities = () =>
  el('div', { class: 'wrap home-abilities' }, [
    el('h2', {}, 'Problems I Solve'),
    el('div', { class: 'ability-grid' }, capabilities.map(([name, title, text, examples]) =>
      el('div', { class: 'ability' }, [
        icon(name),
        el('h3', {}, title),
        el('p', {}, text),
        el('p', { class: 'ability-examples' }, `For example: ${examples}.`),
      ])
    )),
  ]);

const field = (label, control) =>
  el('label', { class: 'field' }, [el('span', {}, label), control]);

const enquiry = () => {
  const name = el('input', { type: 'text', name: 'name', required: '', autocomplete: 'name', placeholder: 'Your name' });
  const topic = el('select', { name: 'topic' }, [...capabilities.map(([, title]) => title), 'Something else']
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

  return el('section', { class: 'home-enquiry', id: 'contact' }, [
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

export const renderLanding = () => [
  intro(),
  el('div', { class: 'home-problems' }, [network(), abilities()]),
  enquiry(),
];
