import {
  $, h, CABINS, WEEK, act, addDays, addMonths, api, dateTime, dayName, daysBetween, money, monthEnd, monthName,
  saved, toast, today, weekday,
} from './util.js';
import { ORIGINS, originName, place } from './places.js';
import { openPicker } from './picker.js';
import { hideFares, showFares } from './fares.js';
import { interval, refreshStatus, status, updateUsage } from './status.js';
import { showTrackers } from './tracking.js';

const MONTHS = 11; // 航空公司大約開賣到 11 個月後
const form = $('form');
const fields = form.elements;

let destination = 'NRT';
let result = null; // 查到的票價：{ query, days: Map(日期 → 那天的票價), lowest, observedAt }
let selected = null;
let latest = 0; // 最後一次查詢的編號，用來忽略比較晚回來的舊結果

// ---------- 條件 ----------
export function setupSearch() {
  const tile = (name, value, text, note) => h('label', { class: 'tile' },
    h('input', { type: 'radio', name, value }), h('span', {}, text, h('small', {}, note)));
  $('origins').append(...ORIGINS.map(([code, name]) => tile('origin', code, name.replace('台北', ''), code)));
  const months = Array.from({ length: MONTHS }, (_, i) => addMonths(today().slice(0, 7), i));
  $('months').append(...months.map((m) => tile('month', m, `${Number(m.slice(5))} 月`, m.slice(0, 4))));

  const last = saved.get('conditions') ?? {};
  fields.origin.value = last.origin ?? 'TPE';
  fields.month.value = months.includes(last.month) ? last.month : months[1];
  fields.trip.value = last.trip ?? 'round';
  fields.stay.value = last.stay ?? 5;
  fields.stops.value = last.stops ?? 'any';
  fields.cabin.value = last.cabin ?? 'economy';
  fields.adults.value = last.adults ?? 1;
  setDestination(last.destination ?? destination);
  showConditions();
  reset();
}

function setDestination(code) {
  destination = code;
  const quick = [...fields.quick].find((r) => r.value === code);
  for (const r of fields.quick) r.checked = r === quick;
  const { city, country } = place(code);
  $('other-place').classList.toggle('on', !quick);
  $('other-place').replaceChildren(...(quick ? ['其他地方', h('small', {}, '搜尋')] : [city, h('small', {}, country ?? '機場代碼')]));
}

function showConditions() {
  const oneWay = fields.trip.value === 'oneway';
  $('stay-field').hidden = oneWay;
  fields.stay.disabled = oneWay;
  const stops = { any: '不限轉機', 0: '只要直飛', 1: '最多轉 1 次' }[fields.stops.value];
  $('more-summary').textContent = `${stops}，${CABINS[fields.cabin.value]}，${fields.adults.value} 位大人`;
}

function readQuery() {
  const month = fields.month.value;
  const first = `${month}-01`;
  return {
    origin: fields.origin.value,
    destination,
    start: first < today() ? today() : first,
    end: monthEnd(month),
    stayDays: fields.trip.value === 'oneway' ? null : Number(fields.stay.value),
    maxStops: fields.stops.value === 'any' ? null : Number(fields.stops.value),
    cabin: fields.cabin.value,
    adults: Number(fields.adults.value),
  };
}

form.addEventListener('change', (e) => {
  if (e.target.name === 'quick') setDestination(e.target.value);
  showConditions();
  reset();
});
form.addEventListener('submit', (e) => {
  e.preventDefault();
  search();
});
$('other-place').addEventListener('click', () => openPicker((code) => {
  setDestination(code);
  reset();
}));
for (const stepper of form.querySelectorAll('.stepper')) {
  const input = fields[stepper.dataset.for];
  stepper.addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (!button) return;
    input[button.value === '1' ? 'stepUp' : 'stepDown']();
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

/** 從各國票價點進來：換成那個地點和日期，直接查。 */
export function searchPlace({ code, departDate, returnDate }) {
  setDestination(code);
  const month = departDate?.slice(0, 7);
  if ([...fields.month].some((r) => r.value === month)) fields.month.value = month;
  if (returnDate) {
    fields.trip.value = 'round';
    fields.stay.value = Math.max(1, daysBetween(departDate, returnDate));
  }
  showConditions();
  $('search').scrollIntoView();
  search();
}

// ---------- 月曆 ----------
function reset() {
  latest += 1;
  result = null;
  selected = null;
  hideFares();
  renderMonth();
  $('month-note').textContent = '按「查最低價」，每天的票價會出現在這裡。';
}

async function search() {
  if (!form.reportValidity()) return;
  reset();
  const id = latest;
  const query = readQuery();
  saved.set('conditions', {
    origin: query.origin, destination, month: fields.month.value, trip: fields.trip.value, stay: fields.stay.value,
    stops: fields.stops.value, cabin: query.cabin, adults: query.adults,
  });
  $('submit').disabled = true;
  $('submit').textContent = '查詢中';
  $('grid').classList.add('loading');
  $('month-note').textContent = '正在比對整個月的票價，通常需要幾秒到一分鐘。';
  // 手機上月曆在條件下方，捲過去才看得到
  if ($('calendar').getBoundingClientRect().top > innerHeight / 2) $('calendar').scrollIntoView();
  let problem = '這個月查不到符合條件的票價。可以換個月份，或放寬轉機次數。';
  try {
    if (!status.intervalMinutes) await refreshStatus();
    const { days, observedAt } = await api('POST', 'calendar', query);
    if (id !== latest) return;
    const priced = days.filter((d) => d.price);
    if (priced.length) {
      const lowest = priced.reduce((a, b) => (b.price < a.price ? b : a)).date;
      result = { query, days: new Map(priced.map((d) => [d.date, d])), lowest, observedAt };
      selected = lowest;
      problem = null;
    }
  } catch (err) {
    problem = err.message;
  } finally {
    $('submit').disabled = false;
    $('submit').textContent = '查最低價';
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
    const perDay = Math.round(2 * 24 * 60 / status.intervalMinutes);
    $('month-note').textContent = `每一格是那天出發的最低票價。紅圈最便宜，綠字也算便宜。${dateTime(result.observedAt)} 查到。`;
    $('track-note').textContent = `每 ${interval()}查一次，出現新低價就寄信。一天約用 ${perDay} 次額度。`;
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
  const trip = query.stayDays ? `來回 ${query.stayDays} 天` : '單程';
  const label = `${originName(query.origin)}到${place(query.destination).city}，${trip}`;
  const { trackers } = await api('POST', 'trackers', { ...query, label });
  showTrackers(trackers);
  toast(`開始追蹤「${label}」。`);
  $('tracking').scrollIntoView();
}));
