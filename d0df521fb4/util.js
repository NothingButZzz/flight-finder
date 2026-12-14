// 在自己的電腦上用假資料測試時，API 和網頁在同一個位置
const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);
const API = LOCAL ? '/api/' : 'https://dxtvxzxtxjedruqjwfoh.supabase.co/functions/v1/api/';

/** 存在這台裝置上的設定。同一個 github.io 網址下還有別的網站，所以加上前綴。 */
export const saved = {
  get: (key) => JSON.parse(localStorage.getItem(`flight-finder.${key}`)),
  set: (key, value) => localStorage.setItem(`flight-finder.${key}`, JSON.stringify(value)),
  remove: (key) => localStorage.removeItem(`flight-finder.${key}`),
};

/** 呼叫 API。登入過期時送出 signedout 事件，由 app.js 換回登入畫面。 */
export async function api(method, path, body) {
  const token = saved.get('token');
  let res;
  try {
    res = await fetch(API + path, {
      method,
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(method === 'GET' ? {} : { 'Content-Type': 'application/json' }),
      },
      ...(method === 'GET' ? {} : { body: JSON.stringify(body ?? {}) }),
    });
  } catch {
    throw new Error('連不上網站，請檢查網路後再試一次。');
  }
  const data = await res.json().catch(() => ({ error: '網站暫時無法使用，請稍後再試。' }));
  if (!res.ok) {
    if (data.code === 'signed_out') document.dispatchEvent(new Event('signedout'));
    throw new Error(data.error);
  }
  return data;
}

export const $ = (id) => document.getElementById(id);

/** 建立元素。文字一律以純文字插入，外部資料不會被當成 HTML。 */
export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === null || value === false) continue;
    if (key.startsWith('on')) el.addEventListener(key.slice(2), value);
    else el.setAttribute(key, value === true ? '' : value);
  }
  el.append(...children.flat().filter((c) => c !== null && c !== undefined && c !== false));
  return el;
}

let toastTimer;
export function toast(text) {
  $('toast').textContent = text;
  $('toast').hidePopover();
  $('toast').showPopover(); // 疊在已開啟的視窗上面
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('toast').hidePopover(), 6000);
}

/** 請使用者確認，回傳有沒有同意。 */
export function ask(title, text, yes) {
  $('ask-title').textContent = title;
  $('ask-text').textContent = text;
  $('ask-yes').textContent = yes;
  $('ask').returnValue = 'no';
  $('ask').showModal();
  return new Promise((resolve) => {
    $('ask').addEventListener('close', () => resolve($('ask').returnValue === 'yes'), { once: true });
  });
}

/** 執行按鈕的動作：進行中先停用按鈕，失敗時顯示原因。 */
export async function act(button, work) {
  button.disabled = true;
  try {
    await work();
  } catch (err) {
    toast(err.message);
  } finally {
    button.disabled = false;
  }
}

// ---------- 日期與數字 ----------
const utc = (date) => new Date(`${date}T00:00:00Z`);
const iso = (d) => d.toISOString().slice(0, 10);
/** 台灣時間的今天 */
export const today = () => iso(new Date(Date.now() + 8 * 3600000));
export const addDays = (date, n) => iso(new Date(utc(date).getTime() + n * 86400000));
export const daysBetween = (a, b) => Math.round((utc(b) - utc(a)) / 86400000);
export const weekday = (date) => utc(date).getUTCDay();
export const WEEK = ['日', '一', '二', '三', '四', '五', '六'];
export const addMonths = (month, n) =>
  iso(new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)) - 1 + n, 1))).slice(0, 7);
export const monthEnd = (month) => addDays(`${addMonths(month, 1)}-01`, -1);
// 用不斷行空白，「1 月 10 日」才不會從中間換行
export const monthName = (month) => `${month.slice(0, 4)}\u00a0年\u00a0${Number(month.slice(5, 7))}\u00a0月`;
export const dayName = (date) => `${Number(date.slice(5, 7))}\u00a0月\u00a0${Number(date.slice(8, 10))}\u00a0日`;

export const money = (n) => `NT$${n.toLocaleString('en-US')}`;

const stamp = new Intl.DateTimeFormat('zh-TW', {
  month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});
export const dateTime = (ms) => stamp.format(ms);

export function duration(minutes) {
  if (!minutes) return '';
  const hours = Math.floor(minutes / 60);
  return [hours ? `${hours}\u00a0小時` : '', minutes % 60 ? `${minutes % 60}\u00a0分` : ''].filter(Boolean).join(' ');
}

export const CABINS = { economy: '經濟艙', premium_economy: '豪華經濟艙', business: '商務艙', first: '頭等艙' };

const STOPS = { null: '不限轉機', 0: '只要直飛' };
/** 例如「不限轉機，經濟艙，1 位大人」 */
export const conditionsText = ({ maxStops, cabin, adults }) =>
  [STOPS[maxStops] ?? `最多轉 ${maxStops} 次`, CABINS[cabin], adults ? `${adults} 位大人` : '還沒填人數'].join('，');
