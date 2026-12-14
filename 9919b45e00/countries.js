import { $, h, api, dayName, money } from './util.js';
import { cheapestByCountry, place } from './places.js';
import { regionList } from './picker.js';
import { searchPlace } from './search.js';

let origin;
let loaded; // 已經查過票價的出發地
let visible = false;

/** 列出從目前的出發地到各國最便宜的來回票價。每個出發地要用掉一次查價次數，所以捲到這一區才查。 */
async function load() {
  if (!visible || origin === loaded) return;
  const code = origin;
  const { city } = place(code);
  loaded = code;
  render([], `正在讀取從${city}出發的票價。`);
  try {
    const { places } = await api('GET', `overview?origin=${code}`);
    if (code === origin) {
      render(places, places.length
        ? `從${city}出發，未來半年內、停留約一週的來回票價，1 位大人、經濟艙。資料來自 Google Flights，每 3 天更新。`
        : `目前沒有從${city}出發的各國票價。可以打開下面的「其他城市和國家」，選一個地方查每天的票價。`);
    }
  } catch (err) {
    if (code === loaded) loaded = null; // 下次捲到這裡再試
    if (code === origin) render([], err.message);
  }
}

function render(places, note) {
  $('countries-note').textContent = note;
  $('priced').replaceChildren(...cheapestByCountry(places).map((p) => h('li', {},
    h('button', { type: 'button', onclick: () => searchPlace(p) },
      h('b', {}, p.country), h('span', {}, money(p.price)),
      h('small', {}, `${p.city}，${dayName(p.departDate)}${p.returnDate ? `到 ${dayName(p.returnDate)}` : ''}`)))));
  $('more-places').replaceChildren(...regionList({ skip: place(origin).country, pick: (code) => searchPlace({ code }) }));
}

document.addEventListener('originchange', (e) => {
  origin = e.detail;
  load();
});
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  load();
}).observe($('countries'));
