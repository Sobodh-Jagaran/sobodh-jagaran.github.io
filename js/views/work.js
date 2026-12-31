/**
 * @author Sobodh Jagaran
 */
import site from '../../content/site.json';
import work from '../../content/work.json';
import { clear, el } from '../utils/dom.js';
import { closingCta, sectionHead, waLink } from './shared.js';

const rand = (value) => `R${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const button = (label, onclick, className = 'demo-pick') =>
  el('button', { type: 'button', class: className, onclick }, label);

const line = (label, value, className = 'demo-line') =>
  el('div', { class: className }, [el('span', {}, label), el('strong', {}, value)]);

const redraw = (node, children) => {
  clear(node);
  children.forEach((child) => node.appendChild(child));
};

const booking = () => {
  const { days, times } = work.booking;
  const taken = new Set(work.booking.taken);
  const panel = el('div', { class: 'demo-panel' });
  let day = days[0];
  let time = null;
  let notice = '';

  const draw = () => redraw(panel, [
    el('div', { class: 'demo-row' }, days.map((name) => {
      const node = button(name, () => { day = name; time = null; notice = ''; draw(); });
      node.setAttribute('aria-pressed', String(name === day));
      return node;
    })),
    el('div', { class: 'demo-slots' }, times.map((slot) => {
      const node = button(slot, () => { time = slot; notice = ''; draw(); });
      node.setAttribute('aria-pressed', String(slot === time));
      if (taken.has(`${day} ${slot}`)) node.setAttribute('disabled', '');
      return node;
    })),
    time
      ? button(`Book ${day} ${time}`, () => {
        taken.add(`${day} ${time}`);
        notice = `Booked: ${day} at ${time}. That time is now closed to others.`;
        time = null;
        draw();
      }, 'btn btn-primary btn-sm')
      : el('p', { class: 'demo-note', role: 'status' }, notice || 'Pick a day and an open time.'),
  ]);

  draw();
  return panel;
};

const dashboard = () => {
  const { products, months, prices } = work.sales;
  const panel = el('div', { class: 'demo-panel' });
  const revenue = (month) => month.units.reduce((sum, units, index) => sum + units * prices[index], 0);
  const most = Math.max(...months.flatMap((month) => month.units));
  let current = months.length - 1;

  const draw = () => {
    const month = months[current];
    const best = month.units.indexOf(Math.max(...month.units));
    redraw(panel, [
      el('div', { class: 'demo-row' }, months.map((item, index) => {
        const node = button(item.name, () => { current = index; draw(); });
        node.setAttribute('aria-pressed', String(index === current));
        return node;
      })),
      line('Sales', rand(revenue(month))),
      line('Best seller', products[best]),
      el('div', { class: 'demo-bars' }, products.map((name, index) =>
        el('div', { class: 'demo-bar' }, [
          el('span', {}, name),
          el('i', { style: { width: `${(month.units[index] / most) * 100}%` } }),
          el('em', {}, String(month.units[index])),
        ])
      )),
    ]);
  };

  draw();
  return panel;
};

const invoice = () => {
  const { customer, vat, orders } = work.invoice;
  const panel = el('div', { class: 'demo-panel' });
  const subtotal = orders.reduce((sum, order) => sum + order.qty * order.price, 0);
  const tax = subtotal * (vat / 100);

  const list = () => redraw(panel, [
    ...orders.map((order) => line(`${order.qty} × ${order.item}`, rand(order.price))),
    button('Create invoice', paper, 'btn btn-primary btn-sm'),
  ]);

  const paper = () => redraw(panel, [
    el('div', { class: 'demo-paper', role: 'status' }, [
      el('h3', {}, `Invoice for ${customer}`),
      ...orders.map((order) => line(`${order.item} (${order.qty})`, rand(order.qty * order.price))),
      line('Subtotal', rand(subtotal)),
      line(`VAT ${vat}%`, rand(tax)),
      line('Total', rand(subtotal + tax), 'demo-line demo-total'),
    ]),
    button('Start again', list, 'btn btn-ghost btn-sm'),
  ]);

  list();
  return panel;
};

const stock = () => {
  const { low, restock } = work.stock;
  const items = work.stock.items.map((item) => ({ ...item }));
  const panel = el('div', { class: 'demo-panel' });

  const draw = () => redraw(panel, items.map((item) => {
    const sell = button('Sell 1', () => { item.qty -= 1; draw(); });
    if (item.qty === 0) sell.setAttribute('disabled', '');
    return el('div', { class: item.qty <= low ? 'demo-stock low' : 'demo-stock' }, [
      el('span', {}, item.name),
      el('strong', {}, item.qty <= low ? `${item.qty} left · reorder` : `${item.qty} left`),
      el('div', { class: 'demo-row' }, [sell, button(`Restock ${restock}`, () => { item.qty += restock; draw(); })]),
    ]);
  }));

  draw();
  return panel;
};

const quote = () => {
  const { perSquareMetre, extraCoat, ceiling, callOut } = work.quote;
  const total = el('strong', {});
  const area = el('input', { type: 'number', min: '1', max: '1000', value: '40', inputmode: 'numeric' });
  const coats = el('select', {}, [el('option', { value: '1' }, '1 coat'), el('option', { value: '2' }, '2 coats')]);
  const roof = el('input', { type: 'checkbox' });

  const update = () => {
    const size = Math.min(Math.max(Number(area.value) || 0, 0), 1000);
    const rate = perSquareMetre + (coats.value === '2' ? extraCoat : 0);
    total.textContent = size ? rand(callOut + size * rate + (roof.checked ? ceiling : 0)) : 'Enter the wall area';
  };

  [area, coats, roof].forEach((control) => control.addEventListener('input', update));
  update();

  return el('div', { class: 'demo-panel' }, [
    el('label', { class: 'field' }, [el('span', {}, 'Wall area in square metres'), area]),
    el('label', { class: 'field' }, [el('span', {}, 'Paint'), coats]),
    el('label', { class: 'demo-check' }, [roof, el('span', {}, 'Include the ceiling')]),
    el('div', { class: 'demo-line demo-total', role: 'status' }, [el('span', {}, 'Estimate'), total]),
  ]);
};

const panels = { booking, dashboard, invoice, stock, quote };

export const renderWork = () => [
  el('section', { class: 'demo-intro' }, [
    el('div', { class: 'wrap' }, [sectionHead(work.kicker, work.title, work.intro, 'h1')]),
  ]),
  ...work.demos.map((demo) =>
    el('section', { class: 'demo-band', id: demo.id }, [
      el('div', { class: 'wrap demo' }, [
        el('div', { class: 'demo-about' }, [
          el('span', { class: 'demo-badge' }, work.badge),
          el('h2', {}, demo.title),
          el('p', {}, demo.text),
          el('a', { class: 'btn btn-ghost btn-sm', href: waLink(site, demo.message) }, demo.cta),
        ]),
        panels[demo.id](),
      ]),
    ])
  ),
  closingCta(site),
];
