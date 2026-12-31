/**
 * @author Sobodh Jagaran
 */
import { el, icon } from '../../utils/dom.js';
import { button, line, redraw } from './kit.js';

const SIZE = 4;
const SIDES = [
  { bit: 1, back: 4, row: -1, col: 0, end: [50, 0] },
  { bit: 2, back: 8, row: 0, col: 1, end: [100, 50] },
  { bit: 4, back: 1, row: 1, col: 0, end: [50, 100] },
  { bit: 8, back: 2, row: 0, col: -1, end: [0, 50] },
];
const ENDS = { 0: ['globe', 'Website'], 3: ['cpu', 'Device'], 14: ['database', 'Database'] };

const turn = (mask) => ((mask << 1) | (mask >> 3)) & 15;

const neighbour = (cell, side) => {
  const row = Math.floor(cell / SIZE) + side.row;
  const col = (cell % SIZE) + side.col;
  return row < 0 || col < 0 || row >= SIZE || col >= SIZE ? null : row * SIZE + col;
};

const linked = (masks) => {
  const seen = new Set([0]);
  const queue = [0];
  while (queue.length) {
    const cell = queue.pop();
    SIDES.forEach((side) => {
      const next = neighbour(cell, side);
      if (next === null || seen.has(next) || !(masks[cell] & side.bit) || !(masks[next] & side.back)) return;
      seen.add(next);
      queue.push(next);
    });
  }
  return seen;
};

const solved = (masks) => {
  const seen = linked(masks);
  return Object.keys(ENDS).every((cell) => seen.has(Number(cell)));
};

const puzzle = () => {
  const masks = Array(SIZE * SIZE).fill(0);
  const seen = new Set([0]);
  const path = [0];
  while (path.length) {
    const cell = path[path.length - 1];
    const open = SIDES.filter((side) => {
      const next = neighbour(cell, side);
      return next !== null && !seen.has(next);
    });
    if (!open.length) {
      path.pop();
      continue;
    }
    const side = open[Math.floor(Math.random() * open.length)];
    const next = neighbour(cell, side);
    masks[cell] |= side.bit;
    masks[next] |= side.back;
    seen.add(next);
    path.push(next);
  }
  let mixed = masks;
  do {
    mixed = masks.map((mask) => {
      let result = mask;
      for (let spin = Math.floor(Math.random() * 4); spin > 0; spin -= 1) result = turn(result);
      return result;
    });
  } while (solved(mixed));
  return mixed;
};

const pipes = (mask) => {
  const node = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  node.setAttribute('viewBox', '0 0 100 100');
  node.setAttribute('aria-hidden', 'true');
  SIDES.filter((side) => mask & side.bit).forEach((side) => {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', `M50 50L${side.end.join(' ')}`);
    node.appendChild(path);
  });
  return node;
};

export const connect = () => {
  const panel = el('div', { class: 'demo-panel' });
  let masks = puzzle();
  let moves = 0;

  const draw = (focus) => {
    const seen = linked(masks);
    const done = solved(masks);
    const tiles = masks.map((mask, cell) => {
      const end = ENDS[cell];
      const node = el('button', {
        type: 'button',
        class: seen.has(cell) ? 'demo-piece lit' : 'demo-piece',
        'aria-label': `Turn piece, row ${Math.floor(cell / SIZE) + 1}, column ${(cell % SIZE) + 1}${end ? `, ${end[1]}` : ''}${seen.has(cell) ? ', connected' : ''}`,
        onclick: () => { masks[cell] = turn(masks[cell]); moves += 1; draw(cell); },
      }, [pipes(mask), end ? el('span', {}, [icon(end[0])]) : null]);
      if (done) node.setAttribute('disabled', '');
      return node;
    });
    redraw(panel, [
      line('Moves', String(moves)),
      el('div', { class: 'demo-board' }, tiles),
      el('p', { class: 'demo-note', role: 'status' }, done
        ? `Connected in ${moves} moves. All three systems are talking.`
        : 'Turn the pieces until the website, database and device are all connected. Lit pieces are linked to the website.'),
      button('New puzzle', () => { masks = puzzle(); moves = 0; draw(); }, 'btn btn-ghost btn-sm', 'shuffle'),
    ]);
    if (focus !== undefined && !done) tiles[focus].focus();
  };

  draw();
  return panel;
};
