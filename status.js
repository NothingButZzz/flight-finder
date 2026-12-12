import { $, h, act, api, toast } from './util.js';

const IGNAV_FREE = 1000; // 註冊時送一次，不會每個月重來

/** 網站目前的設定和用量，由 refreshStatus 更新 */
export const status = {};

export async function refreshStatus() {
  Object.assign(status, await api('GET', 'status'));
  const { usage, limits, testMode, mail, alertTo } = status;
  $('test-banner').hidden = !testMode;
  $('usage').textContent = `Ignav 的免費額度共 ${IGNAV_FREE.toLocaleString('en-US')} 次，已用 ${usage.ignavTotal.toLocaleString('en-US')} 次。`
    + `Google Flights 每個月最多查 ${limits.serpapi} 次，這個月已用 ${usage.serpapiMonth} 次。`;
  $('mail').replaceChildren(...(mail ? [
    h('p', {}, `通知會寄到 ${alertTo.join('、')}。`),
    h('button', { type: 'button', class: 'link', onclick: (e) => act(e.target, sendTest) }, '寄一封測試信給我自己'),
  ] : [h('p', {}, '還沒設定寄件信箱或收件人，所以不會寄出通知。')]));
}

async function sendTest() {
  const { sentTo } = await api('POST', 'mail-test');
  toast(`測試信已寄到 ${sentTo}。`);
}

/** 查價會用掉額度，用完後更新畫面上的數字。更新失敗不影響查到的結果。 */
export const updateUsage = () => refreshStatus().catch(() => {});

/** 自動查價的頻率，例如「3 小時」 */
export const interval = () =>
  (status.intervalMinutes % 60 ? `${status.intervalMinutes} 分鐘` : `${status.intervalMinutes / 60} 小時`);
