import { $, h, api, dayName, money } from './util.js';
import { originName, place } from './places.js';
import { regionList } from './picker.js';
import { searchPlace } from './search.js';

let latest = 0;

/** 列出從目前選的機場出發，各國最便宜的來回票價。 */
export async function loadCountries() {
  latest += 1;
  const id = latest;
  const code = $('form').elements.origin.value;
  render([], `正在讀取從${originName(code)}出發的票價。`);
  try {
    const { places } = await api('GET', `overview?origin=${code}`);
    if (id === latest) render(places, `從${originName(code)}出發，未來半年內、停留約一週的來回票價。資料來自 Google Flights，每 3 天更新。`);
  } catch (err) {
    if (id === latest) render([], err.message);
  }
}

function render(places, note) {
  const best = new Map();
  for (const p of places) {
    const country = place(p.code).country ?? p.country;
    if (!best.has(country) || p.price < best.get(country).price) best.set(country, p);
  }
  $('countries-note').textContent = note;
  $('priced').replaceChildren(...[...best].sort(([, a], [, b]) => a.price - b.price).map(([country, p]) => h('li', {},
    h('button', { type: 'button', onclick: () => searchPlace(p) },
      h('b', {}, country), h('span', {}, money(p.price)),
      h('small', {}, `${p.city}，${dayName(p.departDate)}${p.returnDate ? `到 ${dayName(p.returnDate)}` : ''}`)))));
  $('unpriced').replaceChildren(...regionList({ skip: new Set(best.keys()), pick: (code) => searchPlace({ code }) }));
}

$('origins').addEventListener('change', loadCountries);
