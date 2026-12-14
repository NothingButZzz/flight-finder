import { $, h, CABINS, act, api, ask, dateTime, dayName, duration, money, saved } from './util.js';
import { priceChart } from './chart.js';
import { searchTracked } from './search.js';
import { updateUsage } from './status.js';

let trackers = [];
let interval = 0; // 每條航線隔多久自動查一次（毫秒）
let shown = null; // 目前畫面對應的資料，沒變就不重畫
const opened = new Set(); // 展開查價紀錄的航線

export function showTrackers(data) {
  ({ trackers, interval } = data);
  schedule();
  if (JSON.stringify(data) === shown) return;
  shown = JSON.stringify(data);
  render();
}

function render() {
  const focused = document.activeElement?.dataset.key;
  $('trackers').replaceChildren(...(trackers.length ? trackers.map(card) : [
    h('p', { class: 'empty' }, '還沒有追蹤任何航線。先查票價，再按月曆下方的「追蹤這個月」。'),
  ]));
  const active = trackers.filter((t) => t.active && !t.expired).length;
  $('frequency').textContent = active
    ? `現在每條航線每 ${duration(interval / 60000)}查一次價。免費的查價次數是共用的，追蹤越多條，就會隔越久。` : '';
  for (const t of trackers) {
    const slot = document.querySelector(`[data-chart="${t.id}"]`);
    slot?.replaceChildren(priceChart(t.history, t.low, slot.clientWidth));
  }
  if (focused) document.querySelector(`[data-key="${focused}"]`)?.focus({ preventScroll: true });
}

function card(t) {
  const send = async (method, path) => showTrackers(await api(method, `trackers/${t.id}${path}`));
  const button = (text, work, disabled = false) => h('button', {
    type: 'button', class: 'link', disabled, 'data-key': `${t.id}${text}`, onclick: (e) => act(e.target, work),
  }, text);
  const remove = async () => {
    if (await ask(`刪除「${t.label}」？`, `${t.checks} 次查價紀錄會一起刪除，無法復原。`, '刪除')) await send('DELETE', '');
  };
  const stops = t.maxStops === null ? '' : t.maxStops === 0 ? '，直飛' : `，最多轉 ${t.maxStops} 次`;
  const atLow = t.latest && !t.baselineLeft && t.latest.price === t.low.price;
  // 已經過去的日子曾經更便宜時，說清楚最低價只算還沒出發的日子
  const since = t.low && !t.expired && t.history.some((p) => p.price < t.low.price) ? '還沒出發的日子裡，追蹤以來最低' : '追蹤以來最低';
  const situation = t.expired ? '出發日期已過，停止追蹤。'
    : t.checking ? '正在查價。'
      : t.active ? `下次查價 ${dateTime(Math.max(t.nextCheckAt, Date.now()))}。` : '已暫停。';
  const baseline = t.baselineLeft && !t.expired ? `再查 ${t.baselineLeft} 次價，就會開始判斷新低價。` : '';

  return h('article', { class: 'tracker' },
    h('div', {},
      h('h3', {}, t.label),
      h('p', { class: 'note' }, `${dayName(t.windowStart)}到 ${dayName(t.windowEnd)}出發，${t.adults} 位大人，${CABINS[t.cabin]}${stops}`),
      t.latest ? h('p', { class: `price${atLow ? ' lowest' : ''}` }, money(t.latest.price)) : null,
      t.latest ? h('p', { class: 'note' }, `${dayName(t.latest.departDate)}出發。${since} ${money(t.low.price)}。`) : null,
      h('p', { class: 'state' }, [t.lastError, situation, baseline].filter(Boolean).join('')),
      t.alert ? h('p', { class: 'state' }, alertText(t.alert)) : null,
      h('div', { class: 'actions' },
        t.expired ? null : button('看月曆', () => searchTracked(t)),
        t.expired ? null : button('現在查價', () => send('POST', '/check'), t.checking),
        t.expired ? null : t.active ? button('暫停', () => send('POST', '/pause')) : button('繼續追蹤', () => send('POST', '/resume')),
        button('刪除', remove))),
    h('div', {},
      t.history.length > 1 ? h('div', { 'data-chart': t.id }) : h('p', { class: 'empty' }, '查價兩次以後，這裡會畫出票價走勢。'),
      t.history.length ? records(t) : null));
}

const alertText = (a) => ({
  sent: `${dateTime(a.sentAt ?? a.createdAt)} 寄出 ${money(a.price)} 的新低價通知。`,
  pending: `${money(a.price)} 的新低價通知還沒寄出，會自動再試。${a.lastError ?? ''}`,
  sending: `正在寄出 ${money(a.price)} 的新低價通知。`,
  failed: `${money(a.price)} 的新低價通知寄不出去。${a.lastError}下次查價還是新低價的話，會再試。`,
  expired: `${dateTime(a.createdAt)} 出現新低價 ${money(a.price)}，但通知沒有寄出。下次查價還是新低價的話，會再試。`,
  skipped: `${dateTime(a.createdAt)} 月曆出現 ${money(a.price)}，${a.lastError}，所以沒有寄信。`,
}[a.status]);

function records(t) {
  const row = (p) => h('tr', {}, [dateTime(p.at), money(p.price), dayName(p.departDate)].map((x) => h('td', {}, x)));
  return h('details', {
    open: opened.has(t.id), ontoggle: (e) => opened[e.target.open ? 'add' : 'delete'](t.id),
  },
  h('summary', {}, `查價紀錄（${t.checks} 次）`),
  h('div', { class: 'records', tabindex: '0', role: 'region', 'aria-label': `${t.label}的查價紀錄` }, h('table', {},
    h('thead', {}, h('tr', {}, ['查價時間', '最低票價', '出發'].map((x) => h('th', { scope: 'col' }, x)))),
    h('tbody', {}, t.history.toReversed().map(row)))));
}

// ---------- 定時更新 ----------
let timer;

/** 查價中每 3 秒看一次結果，平常每分鐘一次；切到別的分頁時暫停。 */
function schedule() {
  clearTimeout(timer);
  timer = setTimeout(loadTrackers, trackers.some((t) => t.checking) ? 3000 : 60000);
}

export async function loadTrackers() {
  clearTimeout(timer);
  if (document.hidden || !saved.get('token')) return;
  const wasChecking = trackers.some((t) => t.checking);
  try {
    showTrackers(await api('GET', 'trackers'));
    if (wasChecking && !trackers.some((t) => t.checking)) updateUsage();
  } catch (err) {
    if (shown === null) $('trackers').replaceChildren(h('p', { class: 'empty' }, err.message));
    schedule(); // 暫時連不上，下次再試
  }
}
document.addEventListener('visibilitychange', loadTrackers);

let width = innerWidth;
addEventListener('resize', () => {
  if (innerWidth === width) return;
  width = innerWidth;
  render();
});
