import { $, h } from './util.js';
import { findPlaces, place } from './places.js';

/** 依地區列出國家和城市。skip 是不用列出的國家，pick 會收到選中的機場代碼。 */
export function regionList({ term, skip = null, pick }) {
  return findPlaces(term).map(([region, countries]) => h('section', {}, h('h3', {}, region), h('ul', {},
    countries.filter(([country]) => country !== skip).map(([country, cities]) => h('li', {}, h('span', {}, country),
      h('div', {}, cities.map(([city, code]) =>
        h('button', { type: 'button', class: 'link', onclick: () => pick(code) }, place(code).whole ? `${city}（全部機場）` : city))))))));
}

let onPick;
const choose = (code) => {
  $('picker').close();
  onPick(code);
};

function render() {
  const term = $('picker-search').value;
  const code = term.trim().toUpperCase();
  const list = regionList({ term, pick: choose });
  if (/^[A-Z]{3}$/.test(code) && !place(code).country) {
    list.push(h('button', { type: 'button', class: 'secondary', onclick: () => choose(code) }, `用機場代碼 ${code} 查`));
  }
  $('picker-list').replaceChildren(...(list.length ? list
    : [h('p', { class: 'note' }, '找不到這個地方。可以輸入三個英文字母的機場代碼，例如 NRT。')]));
}

/** 打開選地點的視窗，選好後呼叫 pick(機場代碼)。 */
export function openPicker(title, pick) {
  onPick = pick;
  $('picker-title').textContent = title;
  $('picker-search').value = '';
  render();
  $('picker').showModal();
  // 手機上先不跳出鍵盤，免得遮住清單
  if (matchMedia('(hover: hover)').matches) $('picker-search').focus();
}

$('picker-search').addEventListener('input', render);
$('picker-search').addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' || e.isComposing) return; // 注音還在選字時的 Enter 不算
  e.preventDefault();
  $('picker-list').querySelector('button')?.click();
});
$('picker-close').addEventListener('click', () => $('picker').close());
