/**
 * @author Sobodh Jagaran
 */
import work from '../../../content/work.json';
import { el } from '../../utils/dom.js';
import { button, decisions, line, rand, redraw } from './kit.js';

const SVG = 'http://www.w3.org/2000/svg';

const svg = (tag, props = {}, children = []) => {
  const node = document.createElementNS(SVG, tag);
  Object.entries(props).forEach(([key, value]) => node.setAttribute(key, value));
  children.forEach((child) => node.appendChild(child));
  return node;
};

const whole = (value) => `R${Math.round(value).toLocaleString('en-US')}`;
const sum = (list) => list.reduce((total, value) => total + value, 0);
const percent = (now, before) => Math.round((now / before - 1) * 100);

export const analytics = () => {
  const { months, branches, categories, channels } = work.analytics;
  const panel = el('div', { class: 'demo-panel' });
  let period = 6;
  let branch = 'All';

  const picked = () => (branch === 'All' ? branches : branches.filter((item) => item.name === branch));
  const series = (key) => months.map((_, index) => sum(picked().map((item) => item[key][index])));
  const mix = (names) => names.map((name, index) => ({
    name,
    value: sum(picked().map((item) => sum(item.revenue.slice(-period)) * item.mix[index])) / 100,
  }));
  const split = () => channels.map((name, index) => ({
    name,
    value: sum(picked().map((item) => sum(item.revenue.slice(-period)) * item.channels[index])) / 100,
  }));

  const choice = (label, active, onclick) => {
    const node = button(label, onclick);
    node.setAttribute('aria-pressed', String(active));
    return node;
  };

  const tile = (label, value, now, before) => {
    const change = before ? percent(now, before) : null;
    let note = 'No earlier period';
    if (change === 0) note = 'No change';
    else if (change !== null) note = `${change > 0 ? '▲' : '▼'} ${Math.abs(change)}% on the ${period} before`;
    return el('div', { class: 'demo-tile' }, [
      el('span', {}, label),
      el('strong', {}, value),
      el('em', { class: change < 0 ? 'down' : change > 0 ? 'up' : '' }, note),
    ]);
  };

  const trend = (names, values) => {
    const top = Math.max(...values) * 1.1;
    const x = (index) => ((index + 0.5) / values.length) * 100;
    const y = (value) => 100 - (value / top) * 100;
    const readout = el('p', { class: 'demo-note', role: 'status' });
    const marker = el('i', { class: 'demo-marker' });
    const show = (index) => {
      readout.textContent = `${names[index]}: ${whole(values[index])}`;
      marker.style.left = `${x(index)}%`;
      marker.style.top = `${y(values[index])}%`;
    };
    const points = values.map((value, index) => `${x(index)},${y(value)}`).join(' ');
    const chart = svg('svg', { viewBox: '0 0 100 100', preserveAspectRatio: 'none', 'aria-hidden': 'true' }, [
      svg('line', { x1: 0, x2: 100, y1: 50, y2: 50, class: 'demo-grid' }),
      svg('line', { x1: 0, x2: 100, y1: 100, y2: 100, class: 'demo-grid' }),
      svg('polygon', { points: `${x(0)},100 ${points} ${x(values.length - 1)},100`, class: 'demo-area-fill' }),
      svg('polyline', { points, class: 'demo-line-mark' }),
    ]);
    const hits = el('div', { class: 'demo-hits' }, names.map((name, index) => {
      const node = el('button', { type: 'button', 'aria-label': `${name}: ${whole(values[index])}` });
      ['pointerenter', 'focus', 'click'].forEach((type) => node.addEventListener(type, () => show(index)));
      return node;
    }));
    show(values.length - 1);
    return el('div', { class: 'demo-chart' }, [
      readout,
      el('div', { class: 'demo-plot' }, [chart, marker, hits]),
      el('div', { class: 'demo-axis' }, names.map((name, index) =>
        el('span', {}, values.length > 6 && index % 2 === 0 ? '' : name))),
    ]);
  };

  const draw = () => {
    const revenue = series('revenue');
    const orders = series('orders');
    const returning = series('returning');
    const last = (list) => sum(list.slice(-period));
    const prior = (list) => (period * 2 <= list.length ? sum(list.slice(-period * 2, -period)) : 0);
    const names = months.slice(-period);
    const byCategory = mix(categories).sort((a, b) => b.value - a.value);
    const byChannel = split();
    const total = last(revenue);
    const leader = [...byChannel].sort((a, b) => b.value - a.value)[0];
    const weakest = byCategory[byCategory.length - 1];
    const change = prior(revenue) ? percent(total, prior(revenue)) : null;

    const findings = [];
    if (change !== null) {
      findings.push(change >= 0
        ? [`Revenue up ${change}% on the period before`, 'Keep doing what is working']
        : [`Revenue down ${-change}% on the period before`, 'Find out what changed']);
    }
    findings.push([`${weakest.name} is only ${Math.round((weakest.value / total) * 100)}% of sales`, `Promote ${weakest.name} or drop it`]);
    findings.push([`${leader.name} brings in ${Math.round((leader.value / total) * 100)}%`, `Look after your ${leader.name.toLowerCase()} customers first`]);

    redraw(panel, [
      el('div', { class: 'demo-row' }, [3, 6, 12].map((size) =>
        choice(`${size} months`, size === period, () => { period = size; draw(); }))),
      el('div', { class: 'demo-row' }, ['All', ...branches.map((item) => item.name)].map((name) =>
        choice(name, name === branch, () => { branch = name; draw(); }))),
      el('div', { class: 'demo-tiles' }, [
        tile('Revenue', whole(total), total, prior(revenue)),
        tile('Orders', last(orders).toLocaleString('en-US'), last(orders), prior(orders)),
        tile('Average order', rand(total / last(orders)), total / last(orders), prior(orders) ? prior(revenue) / prior(orders) : 0),
        tile('Returning customers', last(returning).toLocaleString('en-US'), last(returning), prior(returning)),
      ]),
      el('h3', {}, 'Revenue by month'),
      trend(names, revenue.slice(-period)),
      el('h3', {}, 'By category'),
      el('div', { class: 'demo-bars' }, byCategory.map((item) =>
        el('div', { class: 'demo-hbar' }, [
          el('span', {}, item.name),
          el('div', {}, [el('i', { style: { width: `${(item.value / byCategory[0].value) * 100}%` } })]),
          el('em', {}, whole(item.value)),
        ]))),
      el('h3', {}, 'Where sales come from'),
      el('div', { class: 'demo-split' }, byChannel.map((item, index) =>
        el('i', { class: `series-${index + 1}`, style: { flexGrow: item.value } }))),
      el('div', { class: 'demo-legend' }, byChannel.map((item, index) =>
        el('span', {}, [el('i', { class: `series-${index + 1}` }), `${item.name} ${Math.round((item.value / total) * 100)}%`]))),
      decisions(findings),
      el('details', { class: 'demo-table-view' }, [
        el('summary', {}, 'Show the figures as a table'),
        ...names.map((name, index) => line(name, whole(revenue.slice(-period)[index]))),
      ]),
    ]);
  };

  draw();
  return panel;
};
