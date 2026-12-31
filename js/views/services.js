import site from '../../content/site.json';
import services from '../../content/services.json';
import { el } from '../utils/dom.js';
import {
  contactSection,
  faqSection,
  offerGrid,
  processSection,
  sectionHead,
  waLink,
  whySection,
} from './shared.js';

const { offers } = services;

const pricingSection = () =>
  el('section', { id: 'pricing' }, [
    el('div', { class: 'wrap' }, [
      sectionHead(
        'Starting prices',
        'Pick the problem. Get a quote.',
        'Prices shown are starting points. I send you a quote before I start. If I can’t fix it, you don’t pay.'
      ),
      offerGrid(site, offers),
      el('div', { class: 'creds' }, [
        el('p', {}, [
          el('strong', {}, 'Not sure which one? '),
          'Send me the problem and I’ll tell you which offer fits — or whether you need one at all.',
        ]),
        el('a', {
          class: 'btn btn-ghost btn-sm',
          href: waLink(site, 'Hi Sobodh, I’m not sure which offer I need. Here’s my problem: '),
        }, 'Ask on WhatsApp'),
      ]),
    ]),
  ]);

export const renderServices = () => [
  pricingSection(),
  processSection(),
  whySection(site),
  faqSection(site),
  contactSection(site),
];
