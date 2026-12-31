/**
 * @author Sobodh Jagaran
 */
import work from '../../../content/work.json';
import { el } from '../../utils/dom.js';
import { decisions, numberInput, rand, redraw } from './kit.js';

export const profit = () => {
  const { cost, price, units, fixed, step } = work.profit;
  const output = el('div', { class: 'demo-output' });
  const inputs = {
    cost: numberInput(cost, 'What one item costs you'),
    price: numberInput(price, 'What you sell it for'),
    units: numberInput(units, 'Items sold a month'),
    fixed: numberInput(fixed, 'Fixed costs a month'),
  };

  const read = (control) => Math.min(Math.max(Number(control.value) || 0, 0), 10000000);

  const tile = (label, value, down) => el('div', { class: 'demo-tile' }, [
    el('span', {}, label),
    el('strong', { class: down ? 'down' : '' }, value),
  ]);

  const bar = (label, value, top) => el('div', { class: 'demo-hbar' }, [
    el('span', {}, label),
    el('div', {}, [el('i', { style: { width: `${(value / top) * 100}%` } })]),
    el('em', {}, rand(value)),
  ]);

  const draw = () => {
    const v = Object.fromEntries(Object.entries(inputs).map(([key, control]) => [key, read(control)]));
    const each = v.price - v.cost;
    const sales = v.price * v.units;
    const spend = v.cost * v.units + v.fixed;
    const result = sales - spend;
    const even = each > 0 ? Math.ceil(v.fixed / each) : null;
    const top = Math.max(sales, spend, 1);

    let first = ['You lose money on every item', 'Raise the price or cut the cost'];
    if (each > 0 && result < 0) first = [`You need ${even} sales to break even`, `Sell ${even - v.units} more a month`];
    else if (each > 0) first = [`You break even at ${even} sales`, `Sales can drop by ${Math.max(v.units - even, 0)} before you lose money`];

    redraw(output, [
      el('div', { class: 'demo-tiles' }, [
        tile('Profit per item', rand(each), each < 0),
        tile('Margin', v.price ? `${Math.round((each / v.price) * 100)}%` : '0%', each < 0),
        tile('Profit a month', rand(result), result < 0),
        tile('Break-even sales', even === null ? 'Never' : String(even), even === null),
      ]),
      el('div', { class: 'demo-bars' }, [bar('Sales', sales, top), bar('Costs', spend, top)]),
      decisions([first, [`A price ${rand(step)} higher`, `Adds ${rand(step * v.units)} a month if sales hold`]]),
    ]);
  };

  Object.values(inputs).forEach((control) => control.addEventListener('input', draw));
  draw();

  const field = (label, control) => el('label', { class: 'field' }, [el('span', {}, label), control]);
  return el('div', { class: 'demo-panel' }, [
    el('div', { class: 'demo-fields demo-two' }, [
      field('Item costs you (R)', inputs.cost),
      field('You sell it for (R)', inputs.price),
      field('Sold a month', inputs.units),
      field('Fixed costs a month (R)', inputs.fixed),
    ]),
    output,
  ]);
};
