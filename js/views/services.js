import site from '../../content/site.json';
import services from '../../content/services.json';
import { el } from '../utils/dom.js';
import {
  faqSection,
  offerGrid,
  processSection,
  sectionHead,
} from './shared.js';

const { offers } = services;

const pricingSection = () =>
  el('section', { id: 'pricing' }, [
    el('div', { class: 'wrap' }, [
      sectionHead(
        'Pricing',
        'Choose a service.',
        'Most work is charged by the hour. You get an estimate before I start.'
      ),
      offerGrid(site, offers),
    ]),
  ]);

export const renderServices = () => [
  pricingSection(),
  processSection(),
  faqSection(),
];
