import { $, h, act, api, dayName, toast } from './util.js';

export async function refreshStatus() {
  const { usage: { google, ignavUsed }, testMode, mail, alertTo } = await api('GET', 'status');
  $('test-banner').hidden = !testMode;
  $('usage').textContent = `${google
    ? `免費查價次數還剩 ${google.left} 次，${dayName(google.renews)}會補滿 ${google.total} 次。`
    : '目前查不到免費查價次數還剩多少。'}不夠時會改用備用的 Ignav，它只送一次 1,000 次，已用 ${ignavUsed} 次。`;
  $('mail').replaceChildren(...(mail ? [
    h('p', {}, `通知會寄到 ${alertTo.join('、')}。`),
    h('button', { type: 'button', class: 'link', onclick: (e) => act(e.target, sendTest) }, '寄一封測試信給我自己'),
  ] : [h('p', {}, '還沒設定寄件信箱或收件人，所以不會寄出通知。')]));
}

async function sendTest() {
  const { sentTo } = await api('POST', 'mail-test');
  toast(`測試信已寄到 ${sentTo}。`);
}

/** 查價會用掉次數，查完後更新畫面上的數字。更新失敗不影響查到的結果。 */
export const updateUsage = () => refreshStatus().catch(() => {});
