/**
 * @author Sobodh Jagaran
 */
import work from '../../../content/work.json';
import { clear, el, icon, refreshIcons } from '../../utils/dom.js';

export const rand = (value) =>
  `${value < 0 ? '-' : ''}R${Math.abs(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const button = (label, onclick, className = 'demo-pick', iconName = '') =>
  el('button', { type: 'button', class: className, onclick }, iconName ? [icon(iconName), label] : label);

export const line = (label, value, className = 'demo-line') =>
  el('div', { class: className }, [el('span', {}, label), el('strong', {}, value)]);

export const decisions = (rows) =>
  el('div', { class: 'demo-decision', role: 'status' }, [
    el('span', {}, work.decisionsTitle),
    el('ul', {}, rows.map(([output, action]) =>
      el('li', {}, [el('em', {}, output), el('strong', {}, action)])
    )),
  ]);

export const redraw = (node, children) => {
  clear(node);
  children.forEach((child) => node.appendChild(child));
  refreshIcons();
};

export const printSlip = (slip, mark) => {
  document.getElementById('print-slip')?.remove();
  const sheet = el('div', { id: 'print-slip' }, [
    el('p', { class: 'slip-mark' }, mark),
    slip.cloneNode(true),
    el('p', {}, new Date().toLocaleDateString('en-ZA', { day: 'numeric', month: 'long', year: 'numeric' })),
  ]);
  document.body.appendChild(sheet);
  window.addEventListener('afterprint', () => sheet.remove(), { once: true });
  window.print();
};

export const numberInput = (value, label, min = '0') =>
  el('input', { type: 'number', min, max: '10000', value: String(value), inputmode: 'numeric', 'aria-label': label });

export const count = (control) => Math.min(Math.max(Math.floor(Number(control.value)) || 0, 0), 10000);
