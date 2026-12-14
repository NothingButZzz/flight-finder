import { $, h, api, dayName, money } from './util.js';
import { cheapestByCountry, cityOf, place } from './places.js';
import { regionList } from './picker.js';
import { searchPlace } from './search.js';

const AREAS = { europe: '歐洲', america: '北美洲', oceania: '大洋洲' };

let origin;
let loaded; // 已經查過票價的出發地和地區
let visible = false;

/** 列出從目前的出發地到各國最便宜的來回票價。每個出發地的每個地區要用掉一次查價次數，所以捲到這一區、選了地區才查。 */
async function load() {
  const area = document.querySelector('[name=area]:checked').value;
  const wanted = `${origin} ${area}`;
  if (!visible || wanted === loaded) return;
  loaded = wanted;
  const { city } = place(origin);
  const name = AREAS[area] ?? '';
  render([], `正在讀取從${city}到${name || '鄰近國家'}的票價。`);
  try {
    const { places } = await api('GET', `overview?${new URLSearchParams({ origin, ...(area && { area }) })}`);
    if (wanted === loaded) {
      render(places, places.length
        ? `從${city}出發，未來半年內、停留約一週的來回票價，1 位大人、經濟艙。資料來自 Google Flights，每 3 天更新。`
        : `目前沒有從${city}到${name || '各國'}的票價。可以打開下面的「其他城市和國家」，選一個地方查每天的票價。`);
    }
  } catch (err) {
    if (wanted !== loaded) return;
    loaded = null; // 下次捲到這裡再試
    render([], err.message);
  }
}

function render(places, note) {
  $('countries-note').textContent = note;
  $('priced').replaceChildren(...cheapestByCountry(places).map((p) => h('li', {},
    h('button', { type: 'button', onclick: () => searchPlace({ ...p, code: cityOf(p.code) }) },
      h('b', {}, p.country), h('span', {}, money(p.price)),
      h('small', {}, `${p.city}，${dayName(p.departDate)}${p.returnDate ? `到 ${dayName(p.returnDate)}` : ''}`)))));
  $('more-places').replaceChildren(...regionList({ skip: place(origin).country, pick: (code) => searchPlace({ code }) }));
}

document.addEventListener('originchange', (e) => {
  origin = e.detail;
  load();
});
$('areas').addEventListener('change', load);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  load();
}).observe($('countries'));
