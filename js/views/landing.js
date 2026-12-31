import site from '../../content/site.json';
import resume from '../../content/resume.json';
import services from '../../content/services.json';
import { el, icon, link } from '../utils/dom.js';
import { network } from '../utils/network.js';
import { abilityGrid, enquirySection, trustBar, waLink } from './shared.js';

const { categories } = services;

const intro = () =>
  el('div', { class: 'profile' }, [
    el('div', { class: 'wrap profile-inner' }, [
      el('img', { class: 'profile-photo', src: '/assets/profile_pic_480.jpg', alt: site.name }),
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

const abilities = () =>
  el('div', { class: 'wrap home-abilities' }, [
    el('h2', {}, 'Problems I Solve'),
    abilityGrid(categories),
  ]);

export const renderLanding = () => [
  intro(),
  el('div', { class: 'home-problems' }, [network(), abilities()]),
  enquirySection(site, 'home-enquiry'),
];
