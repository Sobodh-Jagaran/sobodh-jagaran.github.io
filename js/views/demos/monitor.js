/**  @author Sobodh Jagaran */

import work from '../../../content/work.json';
import { el } from '../../utils/dom.js';
import { button, decisions, line, redraw } from './kit.js';

export const monitor = () => {
  const { devices, waitSeconds, history, hours } = work.monitor;
  const detail = el('div', { class: 'demo-output' });
  const output = el('div', { class: 'demo-output' });
  const events = [];
  let alerts = 0;
  let selected = 1;

  const note = (text) => {
    events.unshift([new Date().toLocaleTimeString('en-ZA'), text]);
    events.length = Math.min(events.length, history);
  };

  const states = devices.map((device) => ({ ...device, state: 'up', timer: null, drops: 0 }));

  const findings = () => {
    const down = states.filter((device) => device.state === 'down');
    if (down.length > 1) return [[`${down.length} devices are offline together`, 'Check the shared power or network first']];
    if (down.length) return [[`${down[0].name} is offline`, 'Send someone to check its power and cable']];
    if (states.some((device) => device.state === 'checking')) {
      return [['A device stopped answering', 'Wait, it may be a short blip']];
    }
    return [['Everything is online', 'No action needed']];
  };

  const insights = (device) => {
    const rows = [device.finding];
    if (device.sales && device.state === 'down') {
      const hourly = Math.round(device.sales / device.values.length);
      rows.unshift([`${device.name} normally takes about R${hourly.toLocaleString('en-US')} an hour`, 'Send someone now, sales are at risk']);
    }
    return rows;
  };

  const figures = () => {
    const device = states[selected];
    const top = Math.max(...device.values);
    const at = (value) => hours[device.values.indexOf(value)];
    const tiles = device.sales
      ? [...device.tiles, ['Busiest', at(top)], ['Quietest', at(Math.min(...device.values))]]
      : device.tiles;
    redraw(detail, [
      el('h3', {}, `${device.name} today`),
      el('div', { class: 'demo-tiles' }, [...tiles, ['Dropped offline', String(device.drops)]].map(([label, value]) =>
        el('div', { class: 'demo-tile' }, [el('span', {}, label), el('strong', {}, value)]))),
      el('p', { class: 'demo-note' }, device.chart),
      el('div', { class: 'demo-levels' }, device.values.map((value, index) =>
        el('div', { class: 'demo-level' }, [
          el('em', {}, String(value)),
          el('div', {}, [el('i', { style: { height: `${(value / top) * 100}%` } })]),
          el('span', {}, hours[index]),
        ]))),
      decisions(insights(device)),
    ]);
  };

  const refresh = () => {
    states.forEach((device) => {
      device.status.textContent = { up: 'Online', checking: 'Not answering · checking', down: 'Offline · alert sent' }[device.state];
      device.node.classList.toggle('low', device.state === 'checking');
      device.node.classList.toggle('down', device.state === 'down');
      device.toggle.textContent = device.state === 'up' ? 'Unplug' : 'Plug in';
      device.toggle.setAttribute('aria-label', `${device.toggle.textContent} ${device.name}`);
    });
    states.forEach((device, index) => device.pick.setAttribute('aria-pressed', String(index === selected)));
    figures();
    redraw(output, [
      line('Online', `${states.filter((device) => device.state === 'up').length} of ${states.length}`),
      line('Alerts sent', String(alerts)),
      decisions(findings()),
      el('h3', {}, 'What happened'),
      ...(events.length
        ? events.map(([time, text]) => line(text, time))
        : [el('p', { class: 'demo-note' }, 'Nothing yet. Unplug a device.')]),
    ]);
  };

  const toggle = (device) => {
    clearTimeout(device.timer);
    if (device.state === 'up') {
      device.state = 'checking';
      note(`${device.name} stopped answering`);
      device.timer = setTimeout(() => {
        device.state = 'down';
        device.drops += 1;
        alerts += 1;
        note(`Alert: ${device.name} is offline`);
        refresh();
      }, waitSeconds * 1000);
    } else {
      note(device.state === 'down' ? `${device.name} is back online` : `${device.name} recovered, no alert sent`);
      device.state = 'up';
    }
    refresh();
  };

  const rows = states.map((device) => {
    device.status = el('strong', { role: 'status' });
    device.toggle = button('', () => { selected = states.indexOf(device); toggle(device); });
    device.pick = button(device.name, () => { selected = states.indexOf(device); refresh(); });
    device.node = el('div', { class: 'demo-stock' }, [device.pick, device.status, device.toggle]);
    return device.node;
  });

  refresh();
  return el('div', { class: 'demo-panel' }, [
    el('p', { class: 'demo-note' }, `Tap a device to see its figures. Unplug it to raise an alert after ${waitSeconds} seconds.`),
    el('div', { class: 'demo-stock-list' }, rows),
    detail,
    output,
  ]);
};
