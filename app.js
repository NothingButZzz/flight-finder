import { $, api, saved, toast } from './util.js';
import { refreshStatus } from './status.js';
import { setupSearch } from './search.js';
import { loadTrackers } from './tracking.js';
import { loadCountries } from './countries.js';

const dialogs = document.querySelectorAll('dialog');

// ---------- 登入 ----------
function showLogin(message = '') {
  saved.remove('token');
  for (const dialog of dialogs) dialog.close();
  $('app').hidden = true;
  $('login').hidden = false;
  $('login-error').textContent = message;
  $('password').value = '';
  $('password').focus();
}
document.addEventListener('signedout', () => showLogin('登入已經過期，請再輸入一次密碼。'));
$('sign-out').addEventListener('click', () => showLogin());

$('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const button = $('login-form').querySelector('button');
  button.disabled = true;
  $('login-error').textContent = '';
  try {
    const { token } = await api('POST', 'login', { password: $('password').value });
    saved.set('token', token);
    open();
  } catch (err) {
    $('login-error').textContent = err.message;
    $('login-form').classList.add('shake');
    $('password').select();
  } finally {
    button.disabled = false;
  }
});
$('login-form').addEventListener('animationend', () => $('login-form').classList.remove('shake'));

// ---------- 使用說明 ----------
$('open-guide').addEventListener('click', () => $('guide').showModal());
$('guide').addEventListener('close', () => saved.set('guide', 'seen'));

// 點視窗外面就關閉
for (const dialog of dialogs) {
  dialog.addEventListener('click', (e) => {
    const box = dialog.getBoundingClientRect();
    const inside = e.clientX >= box.left && e.clientX <= box.right && e.clientY >= box.top && e.clientY <= box.bottom;
    if (e.target === dialog && !inside) dialog.close();
  });
}

// ---------- 開始 ----------
let ready = false;

/** 先把畫面打開，再補上資料。登入過期時 signedout 會換回登入畫面。 */
function open() {
  $('login').hidden = true;
  $('app').hidden = false;
  if (!ready) setupSearch();
  ready = true;
  loadTrackers();
  loadCountries();
  if (saved.get('guide') !== 'seen') $('guide').showModal();
  refreshStatus().catch((err) => saved.get('token') && toast(err.message));
}

if (saved.get('token')) open();
else showLogin();
