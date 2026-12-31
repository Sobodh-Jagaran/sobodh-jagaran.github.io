/**
 * @author Sobodh Jagaran
 */
import work from '../../../content/work.json';
import { el } from '../../utils/dom.js';
import { button, decisions, printSlip, rand, redraw } from './kit.js';

const COLUMNS = [
  { key: 'date', label: 'Date' },
  { key: 'branch', label: 'Branch' },
  { key: 'product', label: 'Product' },
  { key: 'units', label: 'Units' },
  { key: 'amount', label: 'Amount' },
];

const format = (key, value) => (key === 'amount' ? rand(value) : String(value));

export const report = () => {
  const records = work.report.records.map(([date, branch, product, units, amount]) =>
    ({ date, branch, product, units, amount }));
  const shown = new Set(COLUMNS.map((column) => column.key));
  const output = el('div', { class: 'demo-output' });

  const select = (label, options) => {
    const control = el('select', {}, options.map(([value, text]) => el('option', { value }, text)));
    control.addEventListener('change', () => draw());
    return { control, field: el('label', { class: 'field' }, [el('span', {}, label), control]) };
  };

  const values = (key) => [...new Set(records.map((record) => record[key]))];
  const branch = select('Branch', [['', 'All branches'], ...values('branch').map((name) => [name, name])]);
  const product = select('Product', [['', 'All products'], ...values('product').map((name) => [name, name])]);
  const group = select('Group by', [['', 'No grouping'], ['branch', 'Branch'], ['product', 'Product'], ['date', 'Date']]);

  const result = () => {
    const rows = records.filter((record) =>
      (!branch.control.value || record.branch === branch.control.value)
      && (!product.control.value || record.product === product.control.value));
    const key = group.control.value;
    if (!key) return { rows, columns: COLUMNS.filter((column) => shown.has(column.key)) };
    const groups = new Map();
    rows.forEach((record) => {
      const total = groups.get(record[key]) || { [key]: record[key], units: 0, amount: 0 };
      total.units += record.units;
      total.amount += record.amount;
      groups.set(record[key], total);
    });
    return {
      rows: [...groups.values()].sort((a, b) => b.amount - a.amount),
      columns: COLUMNS.filter((column) => column.key === key || column.key === 'units' || column.key === 'amount'),
    };
  };

  const table = ({ rows, columns }) => el('table', { class: 'demo-table' }, [
    el('thead', {}, [el('tr', {}, columns.map((column) => el('th', {}, column.label)))]),
    el('tbody', {}, rows.map((row) =>
      el('tr', {}, columns.map((column) => el('td', {}, format(column.key, row[column.key])))))),
  ]);

  const download = (data) => {
    const quote = (value) => `"${String(value).replace(/"/g, '""')}"`;
    const csv = [
      ['SAMPLE DATA - NOT A REAL REPORT'],
      data.columns.map((column) => column.label),
      ...data.rows.map((row) => data.columns.map((column) => row[column.key])),
    ].map((cells) => cells.map(quote).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    el('a', { href: url, download: 'sample-report.csv' }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const draw = () => {
    const data = result();
    if (!data.rows.length || !data.columns.length) {
      redraw(output, [el('p', { class: 'demo-note' }, 'Nothing to show. Change a filter or tick a column.')]);
      return;
    }
    const byProduct = new Map();
    let total = 0;
    records
      .filter((record) => !branch.control.value || record.branch === branch.control.value)
      .forEach((record) => {
        total += record.amount;
        byProduct.set(record.product, (byProduct.get(record.product) || 0) + record.amount);
      });
    const chosen = product.control.value;
    const [best, amount] = chosen ? [chosen, byProduct.get(chosen)] : [...byProduct].sort((a, b) => b[1] - a[1])[0];
    const share = Math.round((amount / total) * 100);
    let action = `Protect your ${best} supply first`;
    if (chosen && share < 10) action = `Promote ${best} or drop it`;
    else if (chosen && share < 30) action = `Find ways to sell more ${best}`;
    const sheet = table(data);
    redraw(output, [
      el('div', { class: 'demo-scroll' }, [sheet]),
      el('p', { class: 'demo-note' }, `${data.rows.length} rows`),
      decisions([[`${best} is ${share}% of the money`, action]]),
      el('div', { class: 'demo-row' }, [
        button('Download for Excel', () => download(data), 'btn btn-primary btn-sm', 'download'),
        button('Print or save PDF', () => printSlip(sheet, 'SAMPLE ONLY · NOT A REAL REPORT'), 'btn btn-ghost btn-sm', 'printer'),
      ]),
    ]);
  };

  const ticks = el('div', { class: 'demo-row' }, COLUMNS.map((column) => {
    const box = el('input', { type: 'checkbox' });
    box.checked = true;
    box.addEventListener('change', () => {
      if (box.checked) shown.add(column.key);
      else shown.delete(column.key);
      draw();
    });
    return el('label', { class: 'demo-check' }, [box, el('span', {}, column.label)]);
  }));

  draw();
  return el('div', { class: 'demo-panel' }, [
    el('div', { class: 'demo-fields demo-three' }, [branch.field, product.field, group.field]),
    el('p', { class: 'demo-note' }, 'Columns (when not grouped)'),
    ticks,
    output,
  ]);
};
