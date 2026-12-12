import { isBlocked, normalizeDomain, groupRecent } from './match.js';

const $ = id => document.getElementById(id);
const WEEK = 7 * 864e5;
let domains = [];
let recent = [];
let toastTimer;

function favicon(host) {
  const u = new URL(chrome.runtime.getURL('/_favicon/'));
  u.searchParams.set('pageUrl', `https://${host}`);
  u.searchParams.set('size', '32');
  return u.href;
}

function row(host, meta, label, onClick) {
  const li = document.createElement('li');
  const img = Object.assign(document.createElement('img'), { src: favicon(host), alt: '' });
  const name = Object.assign(document.createElement('span'), { className: 'host', textContent: host });
  const info = Object.assign(document.createElement('span'), { className: 'meta', textContent: meta });
  const btn = Object.assign(document.createElement('button'), { textContent: label, onclick: onClick });
  btn.setAttribute('aria-label', `${label} ${host}`);
  li.append(img, name, info, btn);
  return li;
}

function toast(msg, undo) {
  $('toast-msg').textContent = msg;
  $('toast-undo').hidden = !undo;
  $('toast-undo').onclick = () => { $('toast').hidden = true; undo(); };
  $('toast').hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { $('toast').hidden = true; }, 6000);
}

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

function render() {
  $('blocked').replaceChildren(...domains.map(d => row(d, '', 'Remover', () => unblock(d))));
  $('blocked-empty').hidden = domains.length > 0;
  $('blocked-count').textContent = domains.length || '';
  $('purge-all').hidden = domains.length === 0;

  const q = $('filter').value.trim().toLowerCase();
  const sites = groupRecent(recent, domains).filter(s => s.host.includes(q));
  $('recent').replaceChildren(...sites.map(s => row(s.host, plural(s.visits, 'visita', 'visitas'), 'Bloquear', () => block(s.host))));
  $('recent-empty').hidden = sites.length > 0;
}

async function save(next) {
  domains = [...new Set(next)].sort();
  await chrome.storage.sync.set({ domains });
  render();
}

// Apaga do histórico todas as visitas passadas dos domínios.
async function purge(list) {
  let n = 0;
  for (const d of list) {
    const items = await chrome.history.search({ text: d, startTime: 0, maxResults: 100000 });
    for (const { url } of items) {
      if (isBlocked(url, [d])) { await chrome.history.deleteUrl({ url }); n++; }
    }
  }
  return n;
}

async function loadRecent() {
  recent = await chrome.history.search({ text: '', startTime: Date.now() - WEEK, maxResults: 5000 });
  render();
}

async function block(d) {
  if (domains.includes(d)) return toast(`${d} já está bloqueado`);
  await save([...domains, d]);
  const n = await purge([d]);
  await loadRecent();
  toast(`${d} bloqueado` + (n ? ` · ${plural(n, 'página antiga apagada', 'páginas antigas apagadas')}` : ''));
}

async function unblock(d) {
  await save(domains.filter(x => x !== d));
  toast(`${d} desbloqueado`, () => save([...domains, d]));
}

$('add-form').onsubmit = async e => {
  e.preventDefault();
  const input = $('add-input');
  const d = normalizeDomain(input.value);
  if (!d) {
    $('add-error').textContent = 'Não reconheci esse endereço. Tente algo como youtube.com';
    input.setAttribute('aria-invalid', 'true');
    return input.focus();
  }
  $('add-error').textContent = '';
  input.removeAttribute('aria-invalid');
  input.value = '';
  await block(d);
};
$('add-input').oninput = () => { $('add-error').textContent = ''; $('add-input').removeAttribute('aria-invalid'); };
$('filter').oninput = render;

$('purge-all').onclick = async () => {
  const btn = $('purge-all');
  btn.disabled = true;
  btn.textContent = 'Apagando…';
  const n = await purge(domains);
  btn.disabled = false;
  btn.textContent = 'Apagar visitas antigas de todos';
  await loadRecent();
  toast(n ? `${plural(n, 'página antiga apagada', 'páginas antigas apagadas')}` : 'Nada para apagar: o histórico já está limpo');
};

chrome.storage.onChanged.addListener(c => { if (c.domains) { domains = c.domains.newValue ?? []; render(); } });

({ domains = [] } = await chrome.storage.sync.get('domains'));
await loadRecent();
