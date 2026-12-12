import { isBlocked, normalizeDomain, groupRecent } from './match.js';

const $ = id => document.getElementById(id);
const WEEK = 7 * 864e5;
let domains = [];
let recent = [];
const oldUrls = new Map(); // domínio → URLs que já estavam no histórico
let toastTimer;

function favicon(host) {
  const u = new URL(chrome.runtime.getURL('/_favicon/'));
  u.searchParams.set('pageUrl', `https://${host}`);
  u.searchParams.set('size', '32');
  return u.href;
}

function button(label, host, onClick) {
  const btn = Object.assign(document.createElement('button'), { textContent: label, onclick: onClick });
  btn.setAttribute('aria-label', `${label}: ${host}`);
  return btn;
}

function row(host, meta, ...buttons) {
  const li = document.createElement('li');
  const img = Object.assign(document.createElement('img'), { src: favicon(host), alt: '' });
  const name = Object.assign(document.createElement('span'), { className: 'host', textContent: host });
  const info = Object.assign(document.createElement('span'), { className: 'meta', textContent: meta });
  li.append(img, name, info, ...buttons);
  return li;
}

function toast(msg, actionLabel, action) {
  $('toast-msg').textContent = msg;
  $('toast-undo').hidden = !action;
  $('toast-undo').textContent = actionLabel ?? '';
  $('toast-undo').onclick = () => { $('toast').hidden = true; action(); };
  $('toast').hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { $('toast').hidden = true; }, action ? 10000 : 5000);
}

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const pages = n => plural(n, 'página antiga', 'páginas antigas');

function render() {
  $('blocked').replaceChildren(...domains.map(d => {
    const n = oldUrls.get(d)?.length ?? 0;
    return n
      ? row(d, `${pages(n)} no histórico`, button('Apagar', d, () => purge([d])), button('Remover', d, () => unblock(d)))
      : row(d, '', button('Remover', d, () => unblock(d)));
  }));
  $('blocked-empty').hidden = domains.length > 0;
  $('blocked-count').textContent = domains.length || '';
  $('purge-all').hidden = domains.filter(d => oldUrls.get(d)?.length).length < 2;

  const q = $('filter').value.trim().toLowerCase();
  const sites = groupRecent(recent, domains).filter(s => s.host.includes(q));
  $('recent').replaceChildren(...sites.map(s => row(s.host, plural(s.visits, 'visita', 'visitas'), button('Bloquear', s.host, () => block(s.host)))));
  $('recent-empty').hidden = sites.length > 0;
}

async function save(next) {
  domains = [...new Set(next)].sort();
  await chrome.storage.sync.set({ domains });
  render();
}

async function findOld(list) {
  for (const d of list) {
    const items = await chrome.history.search({ text: d, startTime: 0, maxResults: 100000 });
    oldUrls.set(d, items.map(i => i.url).filter(url => isBlocked(url, [d])));
  }
}

async function purge(list) {
  let n = 0;
  for (const d of list) {
    for (const url of oldUrls.get(d) ?? []) { await chrome.history.deleteUrl({ url }); n++; }
    oldUrls.set(d, []);
  }
  await loadRecent();
  toast(n ? `${pages(n)} ${n === 1 ? 'apagada' : 'apagadas'}` : 'Nada para apagar');
}

async function loadRecent() {
  recent = await chrome.history.search({ text: '', startTime: Date.now() - WEEK, maxResults: 5000 });
  render();
}

async function block(d) {
  if (domains.includes(d)) return toast(`${d} já está bloqueado`);
  await findOld([d]);
  await save([...domains, d]);
  const n = oldUrls.get(d).length;
  if (n) toast(`${d} bloqueado · ${pages(n)} no histórico`, 'Apagar', () => purge([d]));
  else toast(`${d} bloqueado`);
}

async function unblock(d) {
  await save(domains.filter(x => x !== d));
  toast(`${d} desbloqueado`, 'Desfazer', () => save([...domains, d]));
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

$('purge-all').onclick = () => purge(domains);

chrome.storage.onChanged.addListener(c => { if (c.domains) { domains = c.domains.newValue ?? []; render(); } });

({ domains = [] } = await chrome.storage.sync.get('domains'));
await findOld(domains);
await loadRecent();
