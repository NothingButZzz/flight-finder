import {
  $, h, WEEK, act, addDays, addMonths, api, conditionsText, dateTime, dayName, daysBetween, money, monthEnd, monthName,
  saved, toast, today, weekday,
} from './util.js';
import { ORIGINS, cityOf, place, routeText } from './places.js';
import { openPicker } from './picker.js';
import { hideFares, showFares } from './fares.js';
import { updateUsage } from './status.js';
import { showTrackers } from './tracking.js';

const MONTHS = 11; // 航空公司大約開賣到 11 個月後
const form = $('form');
const fields = form.elements;

const route = {}; // 選好的機場代碼：{ origin, destination }
let result = null; // 查到的票價：{ query, days: Map(日期 → 那天的票價), lowest, observedAt }
let selected = null;
let latest = 0; // 最後一次查詢的編號，用來忽略比較晚回來的舊結果

// ---------- 條件 ----------
export function setupSearch() {
  const tile = (name, value, text, note) => h('label', { class: 'tile' },
    h('input', { type: 'radio', name, value }), h('span', {}, text, h('small', {}, note)));
  $('other-origin').before(...ORIGINS.map(([city, code]) => tile('origin', code, city.replace('台北', ''), code)));
  const months = Array.from({ length: MONTHS }, (_, i) => addMonths(today().slice(0, 7), i));
  $('months').append(...months.map((m) => tile('month', m, `${Number(m.slice(5))} 月`, m.slice(0, 4))));

  const last = saved.get('conditions') ?? {};
  setPlace('origin', last.origin ?? 'TPE');
  setPlace('destination', last.destination ?? '/m/07dfk');
  fields.month.value = months.includes(last.month) ? last.month : months[1];
  fields.trip.value = last.trip ?? 'round';
  fields.stay.value = last.stay ?? 5;
  fields.stops.value = last.stops ?? 'any';
  fields.cabin.value = last.cabin ?? 'economy';
  fields.adults.value = last.adults ?? 1;
  showConditions();
  reset();
}

/** 設定出發地或目的地。不在常用按鈕裡的地點，顯示在最後一格。 */
function setPlace(name, code) {
  route[name] = code;
  const quick = [...fields[name]].find((r) => r.value === code);
  for (const r of fields[name]) r.checked = r === quick;
  const { city, country, whole } = place(code);
  const other = $(`other-${name}`);
  other.classList.toggle('on', !quick);
  other.replaceChildren(...(quick ? ['其他地方', h('small', {}, '搜尋')] : [city, h('small', {}, whole ? '全部機場' : country ?? '機場代碼')]));
  if (name === 'origin') document.dispatchEvent(new CustomEvent('originchange', { detail: code }));
}

/** 使用者選了地點。選到和另一邊相同的城市，代表要飛相反方向，就把兩邊對調。 */
function choosePlace(name, code) {
  const other = name === 'origin' ? 'destination' : 'origin';
  if (cityOf(code) === cityOf(route[other])) setPlace(other, route[name]);
  setPlace(name, code);
}

function showConditions() {
  const oneWay = fields.trip.value === 'oneway';
  $('stay-field').hidden = oneWay;
  fields.stay.disabled = oneWay;
  $('more-summary').textContent = conditionsText(readQuery());
}

function readQuery() {
  const month = fields.month.value;
  const first = `${month}-01`;
  return {
    ...route,
    start: first < today() ? today() : first,
    end: monthEnd(month),
    stayDays: fields.trip.value === 'oneway' ? null : Number(fields.stay.value),
    maxStops: fields.stops.value === 'any' ? null : Number(fields.stops.value),
    cabin: fields.cabin.value,
    adults: Number(fields.adults.value),
  };
}

form.addEventListener('change', (e) => {
  if (e.target.name in route) choosePlace(e.target.name, e.target.value);
  showConditions();
  reset();
});
form.addEventListener('submit', (e) => {
  e.preventDefault();
  search();
});
for (const [name, title] of [['origin', '從哪裡出發？'], ['destination', '想去哪裡？']]) {
  $(`other-${name}`).addEventListener('click', () => openPicker(title, (code) => {
    choosePlace(name, code);
    reset();
  }));
}
for (const stepper of form.querySelectorAll('.stepper')) {
  const input = fields[stepper.dataset.for];
  stepper.addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (!button) return;
    input[button.value === '1' ? 'stepUp' : 'stepDown']();
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

/** 從頁面下方回到月曆。窄螢幕的月曆排在條件後面，要直接捲到它。馬上捲到，查完再捲到那天的價格才會準。 */
function scrollToCalendar() {
  const beside = getComputedStyle($('calendar')).position === 'sticky';
  $(beside ? 'search' : 'calendar').scrollIntoView({ behavior: 'instant' });
}

/** 從各國票價點進來：換成那個地點，直接查。有票價的會連條件一起換成清單用的，價格才對得上。 */
export function searchPlace({ code, departDate, returnDate }) {
  choosePlace('destination', code);
  if (departDate) {
    const month = departDate.slice(0, 7);
    if ([...fields.month].some((r) => r.value === month)) fields.month.value = month;
    fields.trip.value = returnDate ? 'round' : 'oneway';
    if (returnDate) fields.stay.value = Math.max(1, daysBetween(departDate, returnDate));
    const before = $('more-summary').textContent;
    Object.entries({ stops: 'any', cabin: 'economy', adults: 1 }).forEach(([name, value]) => { fields[name].value = value; });
    showConditions();
    const after = $('more-summary').textContent;
    if (after !== before) toast(`已換成各國票價用的條件：${after}。`);
  }
  scrollToCalendar();
  search(departDate);
}

/** 從追蹤卡片點進來：換成那條航線的條件，直接查。 */
export function searchTracked(t) {
  setPlace('origin', t.origin);
  setPlace('destination', t.destination);
  Object.entries({
    month: t.windowStart.slice(0, 7), trip: t.stayDays === null ? 'oneway' : 'round', stay: t.stayDays ?? fields.stay.value,
    stops: t.maxStops ?? 'any', cabin: t.cabin, adults: t.adults,
  }).forEach(([name, value]) => { fields[name].value = value; });
  showConditions();
  scrollToCalendar();
  return search();
}

// ---------- 月曆 ----------
function reset() {
  latest += 1;
  result = null;
  selected = null;
  hideFares();
  renderMonth();
  searching(false); // 條件改了，不用等舊的查完
  $('month-note').textContent = '按「查最低價」，每天的票價會出現在這裡。';
}

function searching(busy) {
  $('submit').disabled = busy;
  $('submit').textContent = busy ? '查詢中' : '查最低價';
}

/** 查整個月的票價。查完先選 date 那一天，沒有的話選最便宜的一天。 */
async function search(date) {
  // 沒填好的欄位如果收在「更多條件」裡，要先打開才指得出來，所以表單設成 novalidate，在這裡才檢查
  const more = form.querySelector('input:invalid')?.closest('details');
  if (more) more.open = true;
  if (!form.reportValidity()) return;
  reset();
  const id = latest;
  const query = readQuery();
  saved.set('conditions', {
    ...route, month: fields.month.value, trip: fields.trip.value, stay: fields.stay.value,
    stops: fields.stops.value, cabin: query.cabin, adults: query.adults,
  });
  searching(true);
  $('grid').classList.add('loading');
  $('month-note').textContent = '正在比對整個月的票價，通常需要幾秒到一分鐘。';
  // 手機上月曆在條件下方，捲過去才看得到
  if ($('calendar').getBoundingClientRect().top > innerHeight / 2) $('calendar').scrollIntoView();
  let problem = '這個月查不到符合條件的票價。可以換個月份，或放寬轉機次數。';
  try {
    const { days, observedAt } = await api('POST', 'calendar', query);
    if (id !== latest) return;
    const priced = days.filter((d) => d.price);
    if (priced.length) {
      const lowest = priced.reduce((a, b) => (b.price < a.price ? b : a)).date;
      result = { query, days: new Map(priced.map((d) => [d.date, d])), lowest, observedAt };
      selected = result.days.has(date) ? date : lowest;
      problem = null;
    }
  } catch (err) {
    problem = err.message;
  } finally {
    if (id === latest) searching(false);
    updateUsage();
  }
  if (id !== latest) return;
  renderMonth();
  $('day').scrollIntoView({ block: 'nearest' }); // 月曆很高，確保看得到選中那天的價格
  if (problem) $('month-note').replaceChildren(h('span', { class: 'message' }, problem));
}

function renderMonth() {
  const month = fields.month.value;
  const first = `${month}-01`;
  const days = result?.days ?? new Map();
  const prices = [...days.values()].map((d) => d.price).sort((a, b) => a - b);
  const cheapLine = prices[Math.floor((prices.length - 1) / 4)];
  $('month-title').textContent = monthName(month);
  const query = readQuery();
  $('month-route').textContent = `${routeText(query)}，${conditionsText(query)}`;

  const cells = WEEK.map((d) => h('span', { class: 'head', 'aria-hidden': 'true' }, d));
  for (let date = first; date <= monthEnd(month); date = addDays(date, 1)) {
    const day = days.get(date);
    const lowest = date === result?.lowest;
    const price = day ? `，${money(day.price)}${lowest ? '，這個月最低' : ''}` : '';
    cells.push(h('button', {
      type: 'button', disabled: !day, 'data-date': date, 'aria-pressed': String(date === selected),
      class: `day${lowest ? ' lowest' : day?.price <= cheapLine ? ' cheap' : ''}`,
      style: date === first ? `grid-column: ${weekday(first) + 1}` : null,
      'aria-label': `${dayName(date)} 星期${WEEK[weekday(date)]}${price}`,
      onclick: () => selectDay(date),
    }, h('b', {}, Number(date.slice(8))), h('span', {}, day?.price.toLocaleString('en-US') ?? '')));
  }
  $('grid').classList.remove('loading');
  $('grid').replaceChildren(...cells);
  $('track-row').hidden = !result;
  $('tip').hidden = !result || saved.get('tip') === 'seen';
  if (result) {
    $('month-note').textContent = `每一格是那天出發的${query.adults > 1 ? ` ${query.adults} 人最低總價` : '最低票價'}，不一定含託運行李。紅圈最便宜，綠字也算便宜。${dateTime(result.observedAt)} 查到。`;
  }
  renderDay();
}

const hideTip = () => {
  saved.set('tip', 'seen');
  $('tip').hidden = true;
};
$('tip').querySelector('button').addEventListener('click', hideTip);

function selectDay(date) {
  selected = date;
  for (const el of $('grid').querySelectorAll('.day')) el.setAttribute('aria-pressed', String(el.dataset.date === date));
  hideTip();
  hideFares();
  renderDay();
}

function renderDay() {
  if (!result) {
    $('day').replaceChildren();
    return;
  }
  const { query, days, lowest } = result;
  const day = days.get(selected);
  const extra = day.price - days.get(lowest).price;
  $('day').replaceChildren(
    h('div', {},
      h('p', {}, `${dayName(selected)} 星期${WEEK[weekday(selected)]}出發`),
      h('p', { class: `price${selected === lowest ? ' lowest' : ''}` }, money(day.price)),
      h('p', { class: 'note' }, [
        day.returnDate ? `來回，${dayName(day.returnDate)}回來` : '單程',
        query.adults > 1 ? `${query.adults} 人總價` : '',
        extra ? `比最便宜的日子多 ${money(extra)}` : '這個月最低',
      ].filter(Boolean).join('，'))),
    h('button', { type: 'button', class: 'primary', onclick: (e) => act(e.target, () => showFares(query, day)) }, '看這天的航班'),
  );
}

$('track').addEventListener('click', () => act($('track'), async () => {
  const { query } = result;
  const label = routeText(query);
  showTrackers(await api('POST', 'trackers', { ...query, label }));
  toast(`開始追蹤「${label}」。`);
  $('tracking').scrollIntoView();
}));
