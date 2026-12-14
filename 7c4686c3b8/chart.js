import { h, dateTime, dayName, money } from './util.js';

const NS = 'http://www.w3.org/2000/svg';
const s = (tag, attrs, text = '') => {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  el.textContent = text;
  return el;
};

/** 票價走勢：單一折線，紅點是最低價，滑過或觸碰可以看每次查到的價格。 */
export function priceChart(history, low, width) {
  const H = 190;
  const pad = { top: 16, right: 12, bottom: 28, left: 12 };
  const prices = history.map((p) => p.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const room = (max - min) * 0.18 || max * 0.05;
  const [y0, y1] = [min - room, max + room];
  const [t0, t1] = [history[0].at, history.at(-1).at];
  const right = width - pad.right - 52; // 右邊留給價格刻度
  const x = (t) => pad.left + (t1 === t0 ? 0.5 : (t - t0) / (t1 - t0)) * (right - pad.left);
  const y = (p) => pad.top + (1 - (p - y0) / (y1 - y0)) * (H - pad.top - pad.bottom);
  const points = history.map((p) => `${x(p.at)},${y(p.price)}`).join(' ');

  const svg = s('svg', {
    viewBox: `0 0 ${width} ${H}`, role: 'img',
    'aria-label': `票價走勢，共 ${history.length} 次查價，最低 ${money(min)}，最高 ${money(max)}`,
  });
  for (const p of max === min ? [min] : [min, max]) {
    svg.append(
      s('line', { class: 'rule', x1: pad.left, x2: right, y1: y(p), y2: y(p) }),
      s('text', { x: width - pad.right, y: y(p) + 4, 'text-anchor': 'end' }, p.toLocaleString('en-US')),
    );
  }
  svg.append(
    s('polygon', { class: 'area', points: `${x(t0)},${H - pad.bottom} ${points} ${x(t1)},${H - pad.bottom}` }),
    s('text', { x: pad.left, y: H - 6 }, dateTime(t0)),
    s('text', { x: right, y: H - 6, 'text-anchor': 'end' }, dateTime(t1)),
    s('polyline', { class: 'line', points }),
    s('circle', { class: 'dot low', cx: x(low.at), cy: y(low.price), r: 5 }),
  );
  const cursor = s('line', { class: 'cursor', y1: pad.top, y2: H - pad.bottom, visibility: 'hidden' });
  const dot = s('circle', { class: 'dot', r: 5, visibility: 'hidden' });
  svg.append(cursor, dot);

  const label = h('div', { class: 'chart-label', hidden: true });
  const box = h('div', { class: 'chart' }, svg, label);
  const show = (visible) => {
    label.hidden = !visible;
    for (const el of [cursor, dot]) el.setAttribute('visibility', visible ? 'visible' : 'hidden');
  };
  const point = (e) => {
    const at = e.clientX - box.getBoundingClientRect().left;
    const p = history.reduce((a, b) => (Math.abs(x(b.at) - at) < Math.abs(x(a.at) - at) ? b : a));
    const px = x(p.at);
    cursor.setAttribute('x1', px);
    cursor.setAttribute('x2', px);
    dot.setAttribute('cx', px);
    dot.setAttribute('cy', y(p.price));
    label.replaceChildren(h('b', {}, money(p.price)), `${dateTime(p.at)} 查到，${dayName(p.departDate)}出發`);
    show(true);
    label.style.left = `${Math.max(0, Math.min(px - label.offsetWidth / 2, width - label.offsetWidth))}px`;
  };
  box.addEventListener('pointerdown', point);
  box.addEventListener('pointermove', point);
  box.addEventListener('pointerleave', () => show(false));
  return box;
}
