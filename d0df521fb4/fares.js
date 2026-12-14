import { $, h, act, api, conditionsText, dateTime, dayName, duration, money } from './util.js';
import { place, routeText } from './places.js';
import { updateUsage } from './status.js';

const PAGE = 10;
const box = $('fares');
let latest = 0; // 最後一次查詢的編號，用來忽略比較晚回來的舊結果

export function hideFares() {
  latest += 1;
  box.hidden = true;
}

/** 列出某一天出發的航班。day 是月曆上那一天的資料。 */
export async function showFares(query, day) {
  latest += 1;
  const id = latest;
  const { origin, destination, cabin, adults, maxStops } = query;
  const title = h('h2', {}, h('b', {}, `${dayName(day.date)}的航班。`), day.returnDate ? `${dayName(day.returnDate)}回來。` : '單程。');
  const route = h('p', { class: 'route' }, `${routeText(query)}，${conditionsText(query)}`);
  box.replaceChildren(title, route, h('p', { class: 'note', role: 'status' }, '正在查各家航空公司和旅行社的票價，通常需要十幾秒。'));
  box.hidden = false;
  box.scrollIntoView();
  let content;
  try {
    content = fareList(query, day, await api('POST', 'fares', {
      origin, destination, cabin, adults, maxStops, departDate: day.date, returnDate: day.returnDate,
    }));
  } catch (err) {
    content = [h('p', { class: 'message', role: 'alert' }, err.message)];
  }
  if (id === latest) box.replaceChildren(title, route, ...content);
  updateUsage();
}

function fareList({ origin, destination, adults }, day, { fares, problems, typical, pastLow, observedAt }) {
  const notes = problems.map((p) => h('p', { class: 'message' }, `部分結果沒有查到：${p}`));
  if (!fares.length) return [...notes, h('p', { class: 'note' }, '這一天目前查不到可以訂的航班，請選月曆上的其他日子。')];

  // 同一班去程常配上幾十種回程，先只列最便宜的組合，才看得出各家差異
  const seen = new Set();
  const distinct = fares.filter((f) => {
    const key = f.outbound.flights.join('+') || f;
    return !seen.has(key) && seen.add(key);
  });
  const list = h('ul', { class: 'fare-list' });
  const more = h('button', { type: 'button', class: 'secondary' });
  const all = h('button', { type: 'button', class: 'link' }, `列出全部 ${fares.length} 種去回程組合`);
  const show = (shown, count) => {
    list.replaceChildren(...shown.slice(0, count).map((f) => fareRow(f, f === fares[0] && f.verified)));
    more.hidden = count >= shown.length;
    more.textContent = `再顯示 ${Math.min(PAGE, shown.length - count)} 班`;
    more.onclick = () => show(shown, count + PAGE);
  };
  all.hidden = distinct.length === fares.length;
  all.onclick = () => {
    all.hidden = true;
    show(fares, PAGE);
  };
  show(distinct, PAGE);
  const context = [
    pastLow && `過去兩個月最低 ${money(pastLow)}`,
    typical && `一般在 ${money(typical[0])} 到 ${money(typical[1])} 之間`,
  ].filter(Boolean).join('，');
  const now = fares[0].price;
  const total = [adults > 1 && ` ${adults} 人`, day.returnDate && '來回'].filter(Boolean).join('');
  const google = fares.some((f) => f.source === 'google');
  const cities = [origin, destination].map(place).filter((p) => p.whole).map((p) => p.city).join('和');
  return [
    h('p', { class: 'note' }, `共 ${distinct.length} 班，從最便宜的開始列。${dateTime(observedAt)} 查到。`),
    context && h('p', { class: 'note' }, `這組日期的票價，${context}。`),
    google && now > day.price && h('p', { class: 'note' },
      `月曆上的 ${money(day.price)} 是 Google 稍早的價格，現在最低是 ${money(now)}。`),
    total && h('p', { class: 'note' },
      `價格都是${total}總價。${google && day.returnDate ? '沒列出回程的，到 Google Flights 再選回程時間。' : ''}`),
    h('p', { class: 'note' }, '沒寫行李的航班，代表查不到有沒有含託運行李，訂票前請先確認。'),
    google && h('p', { class: 'note' },
      '「到 Google 看」會打開「最低價格」分頁，有時比這裡更便宜。寫著「分段購票」或「自行轉機」的，訂票前請先看清楚改票、退票和行李的規定。'),
    cities && h('p', { class: 'note' }, `${cities}不只一個機場，訂票前請先看清楚每班的機場代碼。`),
    ...notes, list, h('div', { class: 'more-fares' }, more, all),
  ].filter(Boolean);
}

function fareRow(f, lowest) {
  const day = (time) => time?.slice(0, 10) ?? '';
  const clock = (time) => time?.slice(11, 16) ?? '';
  const leg = (name, l) => h('div', { class: 'leg' },
    h('span', { class: 'note' }, name),
    h('div', {},
      h('p', { class: 'times' }, `${clock(l.departAt)} – ${clock(l.arriveAt)}`,
        day(l.arriveAt) > day(l.departAt) ? h('small', {}, `${dayName(day(l.arriveAt))}抵達`) : null),
      h('p', { class: 'note' }, [l.carrier, l.flights.join('、')].filter(Boolean).join(' '))),
    h('div', {},
      h('p', {}, l.via.length ? `轉機 ${l.via.length} 次` : '直飛'),
      h('p', { class: 'note' }, [duration(l.minutes), l.via.length ? `經 ${l.via.join('、')}` : ''].filter(Boolean).join('，'))),
    h('span', { class: 'note' }, `${l.from} – ${l.to}`));
  const notes = [
    f.verified ? null : '價格待確認',
    f.checkedBags === null ? null : f.checkedBags ? `含 ${f.checkedBags} 件託運行李` : '不含託運行李',
  ].filter(Boolean).join('，');
  const booking = h('div', { class: 'booking', tabindex: '-1', hidden: true });
  const google = f.source === 'google';
  const button = google
    ? f.url && h('a', { class: 'secondary', href: f.url, target: '_blank', rel: 'noopener noreferrer' }, '到 Google 看')
    : h('button', { type: 'button', class: 'secondary', onclick: () => act(button, () => showBooking(button, booking, f.id)) }, '去哪裡訂');
  return h('li', { class: 'fare' },
    h('div', { class: 'legs' },
      leg('去程', f.outbound),
      f.inbound ? leg('回程', f.inbound) : null),
    h('div', { class: 'fare-price' },
      h('p', { class: lowest ? 'lowest' : null }, money(f.price)),
      notes ? h('p', { class: 'note' }, notes) : null),
    button, booking);
}

async function showBooking(button, booking, id) {
  button.textContent = '查詢中';
  try {
    const { options } = await api('POST', 'booking', { id });
    booking.replaceChildren(...bookingOptions(options));
    booking.hidden = false;
    booking.focus(); // 按鈕會消失，把鍵盤的位置移到結果
    button.hidden = true;
  } finally {
    button.textContent = '去哪裡訂';
    updateUsage();
  }
}

function bookingOptions(options) {
  if (!options.length) return [h('p', {}, '這個航班目前沒有訂票連結，可以直接到航空公司網站查詢。')];
  const split = options.some((o) => o.legs.includes('inbound'));
  const whole = options.some((o) => o.legs.length === 2);
  const heading = (legs) => (legs.length === 2 ? '去程和回程一起訂' : legs[0] === 'inbound' ? '只訂回程' : '只訂去程');
  return [
    ...(split && !whole ? [h('p', {}, '這是兩張分開的單程票，去程和回程要各訂一次。')] : []),
    ...options.map((o) => h('section', {},
      split ? h('h3', {}, heading(o.legs)) : null,
      h('ul', {}, o.links.map((l) => h('li', {},
        h('a', { href: l.url, target: '_blank', rel: 'noopener noreferrer' }, l.provider),
        h('span', {}, l.price ? money(l.price) : '價格請看網站'),
        h('span', { class: 'note' }, [l.airline ? '航空公司官網' : '旅行社', l.fare].filter(Boolean).join('，'))))))),
  ];
}
