/**
 * @author Sobodh Jagaran
 */
import site from '../../content/site.json';
import work from '../../content/work.json';
import { clear, el, icon, refreshIcons } from '../utils/dom.js';
import { closingCta, sectionHead, waLink } from './shared.js';

const rand = (value) => `R${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const button = (label, onclick, className = 'demo-pick', iconName = '') =>
  el('button', { type: 'button', class: className, onclick }, iconName ? [icon(iconName), label] : label);

const line = (label, value, className = 'demo-line') =>
  el('div', { class: className }, [el('span', {}, label), el('strong', {}, value)]);

const decisions = (rows) =>
  el('div', { class: 'demo-decision', role: 'status' }, [
    el('span', {}, work.decisionsTitle),
    el('ul', {}, rows.map(([output, action]) =>
      el('li', {}, [el('em', {}, output), el('strong', {}, action)])
    )),
  ]);

const redraw = (node, children) => {
  clear(node);
  children.forEach((child) => node.appendChild(child));
  refreshIcons();
};

const printSlip = (slip, mark) => {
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

const booking = () => {
  const { times, span, calendar } = work.booking;
  const days = calendar.map(({ day, date, taken }) => ({ label: `${day} ${date}`, day, date, taken: new Set(taken) }));
  const panel = el('div', { class: 'demo-panel' });
  let current = span;
  let time = null;
  let notice = '';

  const total = (list) => list.reduce((sum, item) => sum + item.taken.size, 0);

  const summary = () => {
    const shown = days.slice(current - span, current + span + 1);
    return el('div', { class: 'demo-days' }, shown.map((item, index) => {
      const column = el('div', { class: index < span ? 'demo-day past' : 'demo-day' }, [
        el('em', {}, String(item.taken.size)),
        el('div', {}, [el('i', { style: { height: `${(item.taken.size / times.length) * 100}%` } })]),
        el('span', {}, item.day.slice(0, 2)),
        el('span', {}, String(item.date)),
      ]);
      if (index === span) column.classList.add('selected');
      return column;
    }));
  };

  const findings = () => {
    const selected = days[current];
    const open = times.length - selected.taken.size;
    const average = (list) => total(list) / list.length;
    const before = average(days.slice(current - span, current));
    const after = average(days.slice(current + 1, current + span + 1));
    let action = 'No action needed';
    if (open <= 1) action = `Open extra hours on ${selected.label}`;
    else if (open >= times.length - 2) action = `Run a special on ${selected.label}`;
    return [
      [open ? `${selected.label} has ${open} of ${times.length} times open` : `${selected.label} is full`, action],
      [
        `${selected.label}: ${selected.taken.size} booked, previous ${span} days averaged ${before.toFixed(1)}`,
        selected.taken.size < before ? 'Message your regular customers' : 'Keep doing what filled it',
      ],
      [
        `Next ${span} days average ${after.toFixed(1)} booked`,
        after < before ? 'Start promoting them now' : 'Plan for a busy stretch',
      ],
    ];
  };

  const draw = () => {
    const selected = days[current];
    redraw(panel, [
      el('div', { class: 'demo-row' }, days.slice(span, span * 2).map((item, index) => {
        const node = button(item.label, () => { current = span + index; time = null; notice = ''; draw(); });
        node.setAttribute('aria-pressed', String(item === selected));
        return node;
      })),
      el('div', { class: 'demo-slots' }, times.map((slot) => {
        const node = button(slot, () => { time = slot; notice = ''; draw(); });
        node.setAttribute('aria-pressed', String(slot === time));
        if (selected.taken.has(slot)) node.setAttribute('disabled', '');
        return node;
      })),
      time
        ? button(`Book ${selected.label} at ${time}`, () => {
          selected.taken.add(time);
          notice = `Booked: ${selected.label} at ${time}. That time is now closed to others.`;
          time = null;
          draw();
        }, 'btn btn-primary btn-sm', 'calendar-check')
        : el('p', { class: 'demo-note', role: 'status' }, notice || 'Pick a day and an open time.'),
      line(`${selected.label} selected`, `${selected.taken.size} booked · ${times.length - selected.taken.size} open`),
      summary(),
      el('p', { class: 'demo-note' }, `Bookings for the ${span} days before, the selected day and the next ${span}.`),
      decisions(findings()),
    ]);
  };

  draw();
  return panel;
};

const dashboard = () => {
  const { products, prices, monthNames } = work.sales;
  const months = work.sales.months.map((month) => ({ name: month.name, units: [...month.units] }));
  const panel = el('div', { class: 'demo-panel' });
  let current = months.length - 1;
  let product = null;

  const revenue = (month) => month.units.reduce((sum, units, index) => sum + units * prices[index], 0);
  const change = (now, before) => (before ? Math.round((now / before - 1) * 100) : null);
  const compare = (percent, name) => {
    if (percent === null) return '';
    if (!percent) return `, level with ${name}`;
    return `, ${percent > 0 ? 'up' : 'down'} ${Math.abs(percent)}% on ${name}`;
  };

  const productFindings = () => {
    const name = products[product];
    const units = months[current].units[product];
    const before = months[current - 1];
    const percent = before ? change(units, before.units[product]) : null;
    let action = 'Compare with another month';
    if (percent > 0) action = `Make more ${name}`;
    else if (percent < 0) action = `Order less ${name}`;
    else if (percent === 0) action = `Keep ${name} as it is`;
    return [[`${name}: ${units} sold${compare(percent, before?.name)}`, action]];
  };

  const findings = () => {
    if (product !== null) return productFindings();
    const month = months[current];
    if (!revenue(month)) return [[`No sales entered for ${month.name}`, 'Check the figures']];
    const best = month.units.indexOf(Math.max(...month.units));
    const share = Math.round((month.units[best] * prices[best] / revenue(month)) * 100);
    const rows = [[`${products[best]} brings in ${share}% of sales`, `Never let ${products[best]} run out`]];
    const before = months[current - 1];
    if (!before) return rows;
    const changes = products
      .map((name, index) => ({ name, percent: change(month.units[index], before.units[index]) }))
      .filter((item) => item.percent !== null)
      .sort((a, b) => b.percent - a.percent);
    const up = changes[0];
    const down = changes[changes.length - 1];
    if (up?.percent > 0) rows.push([`${up.name} up ${up.percent}% on ${before.name}`, `Make more ${up.name}`]);
    if (down?.percent < 0) rows.push([`${down.name} down ${-down.percent}% on ${before.name}`, `Order less ${down.name}`]);
    return rows;
  };

  const report = () => el('div', { class: 'demo-paper' }, [
    el('h3', {}, `Sales report for ${months[current].name}`),
    ...products.map((name, index) =>
      line(`${name} (${months[current].units[index]})`, rand(months[current].units[index] * prices[index]))),
    line('Total', rand(revenue(months[current])), 'demo-line demo-total'),
    el('h3', {}, 'Decisions'),
    ...findings().map(([output, action]) => line(output, action)),
  ]);

  const trend = () => {
    const value = (month) => (product === null ? revenue(month) : month.units[product]);
    const top = Math.max(1, ...months.map(value));
    return el('div', { class: 'demo-levels' }, months.map((month, index) => {
      const node = el('button', {
        type: 'button',
        class: 'demo-level demo-month',
        'aria-pressed': String(index === current),
        onclick: () => { current = index; draw(); },
      }, [
        el('em', {}, product === null ? `R${(revenue(month) / 1000).toFixed(1)}k` : String(month.units[product])),
        el('div', {}, [el('i', { style: { height: `${(value(month) / top) * 100}%` } })]),
        el('span', {}, month.name),
      ]);
      return node;
    }));
  };

  const entry = () => {
    const name = monthNames[months.length];
    if (!name) return el('p', { class: 'demo-note' }, 'This demo holds eight months. Reload the page to start again.');
    const last = months[months.length - 1];
    const inputs = products.map((label, index) => numberInput(last.units[index], `${label} sold in ${name}`));
    return el('div', { class: 'demo-entry' }, [
      el('h3', {}, `Add ${name} sales`),
      el('div', { class: 'demo-fields' }, products.map((label, index) =>
        el('label', { class: 'field' }, [el('span', {}, label), inputs[index]]))),
      button(`Add ${name}`, () => {
        months.push({ name, units: inputs.map(count) });
        current = months.length - 1;
        draw();
      }, 'demo-pick', 'plus'),
    ]);
  };

  const draw = () => {
    const month = months[current];
    const before = months[current - 1];
    const most = Math.max(1, ...months.flatMap((item) => item.units));
    redraw(panel, [
      line(`${month.name} sales`, `${rand(revenue(month))}${before ? compare(change(revenue(month), revenue(before)), before.name) : ''}`),
      trend(),
      el('p', { class: 'demo-note' }, product === null
        ? 'Tap a month to see it, or a product to follow it.'
        : `Showing ${products[product]} only. Tap it again to see everything.`),
      el('div', { class: 'demo-bars' }, products.map((name, index) =>
        el('button', {
          type: 'button',
          class: 'demo-bar',
          'aria-pressed': String(index === product),
          onclick: () => { product = product === index ? null : index; draw(); },
        }, [
          el('span', {}, name),
          el('i', { style: { width: `${(month.units[index] / most) * 100}%` } }),
          el('em', {}, String(month.units[index])),
        ])
      )),
      decisions(findings()),
      el('div', { class: 'demo-row' }, [
        button('Print or save report', () => printSlip(report(), 'SAMPLE ONLY · NOT A REAL REPORT'), 'btn btn-primary btn-sm', 'printer'),
      ]),
      entry(),
    ]);
  };

  draw();
  return panel;
};

const invoice = () => {
  const { customer, vat, deposit, catalogue } = work.invoice;
  let orders = work.invoice.orders.map((order) => ({ ...order }));
  const panel = el('div', { class: 'demo-panel' });

  const item = el('select', {}, catalogue.map((entry, index) =>
    el('option', { value: String(index) }, `${entry.item} · ${rand(entry.price)}`)
  ));
  const quantity = el('input', { type: 'number', min: '1', max: '10000', inputmode: 'numeric' });
  const suggest = () => { quantity.value = String(catalogue[Number(item.value)].qty); };
  item.addEventListener('change', suggest);
  suggest();

  const add = () => {
    const entry = catalogue[Number(item.value)];
    const count = Math.min(Math.floor(Number(quantity.value)), 10000);
    if (!(count >= 1)) return;
    const existing = orders.find((order) => order.item === entry.item);
    if (existing) existing.qty += count;
    else orders.push({ item: entry.item, price: entry.price, qty: count });
    list();
  };

  const subtotal = () => orders.reduce((sum, order) => sum + order.qty * order.price, 0);

  const orderRow = (order) => {
    const remove = button('', () => { orders = orders.filter((other) => other !== order); list(); }, 'demo-pick demo-icon', 'trash-2');
    remove.setAttribute('aria-label', `Remove ${order.item}`);
    return el('div', { class: 'demo-order' }, [
      el('span', {}, `${order.qty} × ${order.item}`),
      el('strong', {}, rand(order.qty * order.price)),
      remove,
    ]);
  };

  const list = () => {
    const create = button('Create invoice', paper, 'btn btn-primary btn-sm', 'file-text');
    if (!orders.length) create.setAttribute('disabled', '');
    redraw(panel, [
      el('div', { class: 'demo-add' }, [
        el('label', { class: 'field' }, [el('span', {}, 'Item'), item]),
        el('label', { class: 'field' }, [el('span', {}, 'Quantity'), quantity]),
        button('Add', add, 'demo-pick', 'plus'),
      ]),
      ...(orders.length
        ? orders.map(orderRow)
        : [el('p', { class: 'demo-note' }, 'No items yet. Add one above.')]),
      line('Subtotal', rand(subtotal()), 'demo-line demo-total'),
      create,
    ]);
  };

  const paper = () => {
    const tax = subtotal() * (vat / 100);
    const total = subtotal() + tax;
    const advice = total > deposit.over
      ? [`Total is over ${rand(deposit.over)}`, `Ask for a ${rand(total * (deposit.percent / 100))} deposit before printing`]
      : [`Total is under ${rand(deposit.over)}`, 'Print now, collect on delivery'];
    const slip = el('div', { class: 'demo-paper', role: 'status' }, [
      el('h3', {}, `Invoice for ${customer}`),
      ...orders.map((order) => line(`${order.item} (${order.qty})`, rand(order.qty * order.price))),
      line('Subtotal', rand(subtotal())),
      line(`VAT ${vat}%`, rand(tax)),
      line('Total', rand(total), 'demo-line demo-total'),
    ]);
    redraw(panel, [
      slip,
      decisions([advice]),
      el('div', { class: 'demo-row' }, [
        button('Print or save PDF', () => printSlip(slip, 'SAMPLE ONLY · NOT A REAL INVOICE'), 'btn btn-primary btn-sm', 'printer'),
        button('Update invoice', list, 'btn btn-ghost btn-sm', 'pencil'),
      ]),
    ]);
  };

  list();
  return panel;
};

const numberInput = (value, label, min = '0') =>
  el('input', { type: 'number', min, max: '10000', value: String(value), inputmode: 'numeric', 'aria-label': label });

const count = (control) => Math.min(Math.max(Math.floor(Number(control.value)) || 0, 0), 10000);

const stock = () => {
  const { maxItems } = work.stock;
  let items = work.stock.items.map((item) => ({ ...item }));
  const chart = el('div', { class: 'demo-levels' });
  const rows = el('div', { class: 'demo-stock-list' });
  const output = el('div', { class: 'demo-output' });

  const isLow = (item) => item.qty <= item.low;
  const orderFor = (item) => Math.max(item.low * 2 - item.qty, 1);

  const orderSlip = (short) => el('div', { class: 'demo-paper' }, [
    el('h3', {}, 'Order list'),
    ...short.map((item) => line(`${item.name} (${item.qty} left)`, `Order ${orderFor(item)}`)),
  ]);

  const refresh = () => {
    const top = Math.max(1, ...items.map((item) => Math.max(item.qty, item.low)));
    redraw(chart, items.map((item) =>
      el('div', { class: isLow(item) ? 'demo-level low' : 'demo-level' }, [
        el('em', {}, String(item.qty)),
        el('div', {}, [
          el('i', { style: { height: `${(item.qty / top) * 100}%` } }),
          el('b', { style: { bottom: `${(item.low / top) * 100}%` } }),
        ]),
        el('span', {}, item.name),
      ])
    ));
    items.forEach((item) => {
      item.status.textContent = isLow(item) ? `${item.qty} left · reorder` : `${item.qty} left`;
      item.node.classList.toggle('low', isLow(item));
    });
    const short = items.filter(isLow);
    const print = button('Print order list', () => printSlip(orderSlip(short), 'SAMPLE ONLY · NOT A REAL ORDER'), 'btn btn-primary btn-sm', 'printer');
    if (!short.length) print.setAttribute('disabled', '');
    redraw(output, [
      items.length ? decisions(short.length
        ? short.map((item) => [`${item.name}: ${item.qty} left, warn at ${item.low}`, `Order ${orderFor(item)}`])
        : [['Everything is above its warning level', 'Order nothing, keep the cash']]) : null,
      print,
    ].filter(Boolean));
  };

  const row = (item) => {
    const amount = numberInput(1, `Quantity of ${item.name} to sell or restock`, '1');
    const level = numberInput(item.low, `Warning level for ${item.name}`);
    level.addEventListener('input', () => { item.low = count(level); refresh(); });
    const remove = button('', () => { items = items.filter((other) => other !== item); build(); }, 'demo-pick demo-icon', 'trash-2');
    remove.setAttribute('aria-label', `Remove ${item.name}`);
    item.status = el('strong', {});
    item.node = el('div', { class: 'demo-stock' }, [
      el('span', {}, item.name),
      item.status,
      remove,
      el('div', { class: 'demo-row demo-move' }, [
        amount,
        button('Sell', () => { item.qty -= Math.min(count(amount), item.qty); refresh(); }, 'demo-pick', 'minus'),
        button('Restock', () => { item.qty += count(amount); refresh(); }, 'demo-pick', 'package-plus'),
        el('label', { class: 'demo-warn' }, [el('span', {}, 'Warn at'), level]),
      ]),
    ]);
    return item.node;
  };

  const build = () => {
    redraw(rows, items.length
      ? items.map(row)
      : [el('p', { class: 'demo-note' }, 'No items yet. Add one above.')]);
    refresh();
  };

  const name = el('input', { type: 'text', maxlength: '30', placeholder: 'Item name' });
  const quantity = numberInput(10, 'Starting quantity');
  const warnAt = numberInput(5, 'Warn at');
  const note = el('p', { class: 'demo-note', role: 'status' });

  const add = () => {
    const label = name.value.trim();
    const existing = items.find((item) => item.name.toLowerCase() === label.toLowerCase());
    if (!label) note.textContent = 'Type an item name first.';
    else if (existing) note.textContent = `${existing.name} is already on the list.`;
    else if (items.length >= maxItems) note.textContent = `This demo holds ${maxItems} items. Remove one first.`;
    else {
      items.push({ name: label, qty: count(quantity), low: count(warnAt) });
      name.value = '';
      note.textContent = '';
      build();
    }
  };

  build();
  return el('div', { class: 'demo-panel' }, [
    el('div', { class: 'demo-add demo-new' }, [
      el('label', { class: 'field' }, [el('span', {}, 'New item'), name]),
      el('label', { class: 'field' }, [el('span', {}, 'Quantity'), quantity]),
      el('label', { class: 'field' }, [el('span', {}, 'Warn at'), warnAt]),
      button('Add', add, 'demo-pick', 'plus'),
    ]),
    note,
    chart,
    el('p', { class: 'demo-note' }, 'Bars show what is on the shelf. The dashed line is the warning level.'),
    rows,
    output,
  ]);
};

const quote = () => {
  const { perSquareMetre, extraCoat, ceiling, callOut, visitOver, depositPercent, maxRooms } = work.quote;
  let rooms = work.quote.rooms.map((room) => ({ ...room }));
  const chart = el('div', { class: 'demo-levels' });
  const rows = el('div', { class: 'demo-stock-list' });
  const output = el('div', { class: 'demo-output' });

  const priceOf = (room) => room.area
    ? room.area * (perSquareMetre + (room.coats === 2 ? extraCoat : 0)) + (room.ceiling ? ceiling : 0)
    : 0;

  const describe = (room) =>
    `${room.name}: ${room.area} m², ${room.coats} ${room.coats === 1 ? 'coat' : 'coats'}${room.ceiling ? ', ceiling' : ''}`;

  const refresh = () => {
    const priced = rooms.filter((room) => priceOf(room));
    const total = priced.length ? callOut + priced.reduce((sum, room) => sum + priceOf(room), 0) : 0;
    const top = Math.max(1, ...priced.map(priceOf));
    const dearest = priced.find((room) => priceOf(room) === top);

    redraw(chart, rooms.map((room) =>
      el('div', { class: 'demo-level' }, [
        el('em', {}, `R${Math.round(priceOf(room)).toLocaleString('en-US')}`),
        el('div', {}, [el('i', { style: { height: `${(priceOf(room) / top) * 100}%` } })]),
        el('span', {}, room.name),
      ])
    ));

    if (!priced.length) {
      redraw(output, [el('p', { class: 'demo-note' }, 'Add a room with a wall area to get an estimate.')]);
      return;
    }

    const slip = el('div', { class: 'demo-paper' }, [
      el('h3', {}, 'Painting estimate'),
      ...priced.map((room) => line(describe(room), rand(priceOf(room)))),
      line('Call-out', rand(callOut)),
      line('Estimate', rand(total), 'demo-line demo-total'),
    ]);
    const message = [
      'Hi Sobodh, I tried your quote calculator demo. Sample estimate:',
      ...priced.map((room) => `${describe(room)} = ${rand(priceOf(room))}`),
      `Total: ${rand(total)}`,
      'I need a calculator for: ',
    ].join('\n');

    redraw(output, [
      line('Call-out', rand(callOut)),
      line('Estimate', rand(total), 'demo-line demo-total'),
      decisions([
        total > visitOver
          ? [`Job is over ${rand(visitOver)}`, 'Visit the site before confirming']
          : [`Job is under ${rand(visitOver)}`, 'Accept online without a visit'],
        [`${depositPercent}% of the estimate`, `Ask for a ${rand(total * (depositPercent / 100))} deposit`],
        [`${dearest.name} costs the most at ${rand(top)}`, 'Offer it last if the budget is tight'],
      ]),
      el('div', { class: 'demo-row' }, [
        button('Send this estimate', () => window.open(waLink(site, message), '_blank', 'noopener'), 'btn btn-primary btn-sm', 'send'),
        button('Print or save PDF', () => printSlip(slip, 'SAMPLE ONLY · NOT A REAL ESTIMATE'), 'btn btn-ghost btn-sm', 'printer'),
      ]),
    ]);
  };

  const row = (room) => {
    const area = numberInput(room.area, `Wall area of ${room.name} in square metres`);
    const coats = el('select', { 'aria-label': `Coats of paint for ${room.name}` }, [
      el('option', { value: '1' }, '1 coat'),
      el('option', { value: '2' }, '2 coats'),
    ]);
    coats.value = String(room.coats);
    const roof = el('input', { type: 'checkbox' });
    roof.checked = room.ceiling;
    area.addEventListener('input', () => { room.area = count(area); refresh(); });
    coats.addEventListener('change', () => { room.coats = Number(coats.value); refresh(); });
    roof.addEventListener('change', () => { room.ceiling = roof.checked; refresh(); });
    const remove = button('', () => { rooms = rooms.filter((other) => other !== room); build(); }, 'demo-pick demo-icon', 'trash-2');
    remove.setAttribute('aria-label', `Remove ${room.name}`);

    return el('div', { class: 'demo-stock demo-room' }, [
      el('span', {}, room.name),
      remove,
      el('div', { class: 'demo-row demo-move' }, [
        el('label', { class: 'demo-warn demo-area' }, [area, el('span', {}, 'm²')]),
        coats,
        el('label', { class: 'demo-check' }, [roof, el('span', {}, 'Ceiling')]),
      ]),
    ]);
  };

  const build = () => {
    redraw(rows, rooms.length
      ? rooms.map(row)
      : [el('p', { class: 'demo-note' }, 'No rooms yet. Add one above.')]);
    refresh();
  };

  const name = el('input', { type: 'text', maxlength: '24', placeholder: 'Room name' });
  const size = numberInput(20, 'Wall area in square metres', '1');
  const note = el('p', { class: 'demo-note', role: 'status' });

  const add = () => {
    const label = name.value.trim() || `Room ${rooms.length + 1}`;
    if (rooms.length >= maxRooms) {
      note.textContent = `This demo holds ${maxRooms} rooms. Remove one first.`;
      return;
    }
    rooms.push({ name: label, area: count(size), coats: 1, ceiling: false });
    name.value = '';
    note.textContent = '';
    build();
  };

  build();
  return el('div', { class: 'demo-panel' }, [
    el('div', { class: 'demo-add' }, [
      el('label', { class: 'field' }, [el('span', {}, 'New room'), name]),
      el('label', { class: 'field' }, [el('span', {}, 'Wall m²'), size]),
      button('Add', add, 'demo-pick', 'plus'),
    ]),
    note,
    chart,
    el('p', { class: 'demo-note' }, 'Bars show what each room adds to the price.'),
    rows,
    output,
  ]);
};

const panels = { booking, dashboard, invoice, stock, quote };

export const renderWork = () => {
  const sections = work.demos.map((demo) =>
    el('section', { class: 'demo-band', id: demo.id }, [
      el('div', { class: 'demo' }, [
        el('div', { class: 'demo-about' }, [
          el('span', { class: 'demo-badge' }, work.badge),
          el('h2', {}, demo.title),
          el('p', {}, demo.text),
        ]),
        panels[demo.id](),
        el('div', { class: 'demo-about demo-after' }, [
          el('h3', {}, work.gainsTitle),
          el('ul', {}, demo.gains.map((gain) => el('li', {}, [icon('check'), gain]))),
          el('a', { class: 'btn btn-ghost btn-sm', href: waLink(site, demo.message) }, demo.cta),
        ]),
      ]),
    ])
  );

  const select = (id) => {
    sections.forEach((section) => { section.hidden = section.id !== id; });
    tabs.forEach((tab, index) => tab.setAttribute('aria-pressed', String(work.demos[index].id === id)));
  };

  const tabs = work.demos.map((demo) =>
    button(demo.tab, () => {
      select(demo.id);
      window.history.replaceState(window.history.state, '', `#${demo.id}`);
    }, 'demo-tab', demo.icon)
  );

  const linked = window.location.hash.slice(1);
  select(work.demos.some((demo) => demo.id === linked) ? linked : work.demos[0].id);

  return [
    el('section', { class: 'demo-intro' }, [
      el('div', { class: 'wrap' }, [
        sectionHead('', work.title, work.intro, 'h1'),
      ]),
    ]),
    el('div', { class: 'wrap demo-shell' }, [
      el('nav', { class: 'demo-tabs', 'aria-label': work.title }, tabs),
      el('div', { class: 'demo-pages' }, sections),
    ]),
    closingCta(site),
  ];
};
