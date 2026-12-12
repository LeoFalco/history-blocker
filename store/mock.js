// Simula as APIs do Chrome para tirar capturas de tela da página de opções fora da extensão.
const now = Date.now(), H = 36e5;
const sites = [
  ['github.com', 2, 1, 40], ['mail.google.com', 3, 1, 25], ['youtube.com', 5, 37, 3],
  ['pt.wikipedia.org', 9, 1, 6], ['reddit.com', 14, 1, 11], ['netflix.com', 20, 1, 4],
  ['news.ycombinator.com', 30, 1, 9], ['amazon.com.br', 50, 1, 3], ['globo.com', 70, 1, 5],
  ['tiktok.com', 400, 14, 2], ['instagram.com', 900, 0, 1],
];
let items = sites.flatMap(([host, ago, pages, visits]) =>
  Array.from({ length: pages }, (_, i) => ({ url: `https://www.${host}/p${i}`, visitCount: visits, lastVisitTime: now - (ago + i) * H })));
let store = { domains: ['instagram.com', 'tiktok.com'] };

window.chrome = {
  runtime: { getURL: p => location.origin + p },
  storage: { sync: { get: async () => store, set: async v => { store = { ...store, ...v }; } }, onChanged: { addListener() {} } },
  history: {
    search: async ({ text, startTime }) => items.filter(i => i.url.includes(text) && i.lastVisitTime >= startTime),
    deleteUrl: async ({ url }) => { items = items.filter(i => i.url !== url); },
  },
};

new MutationObserver(() => document.querySelectorAll('img[src*="_favicon"]').forEach(img => {
  const host = new URL(new URL(img.src).searchParams.get('pageUrl')).hostname;
  img.src = `https://www.google.com/s2/favicons?domain=${host}&sz=64`;
})).observe(document, { childList: true, subtree: true });

if (location.hash === '#block') addEventListener('load', () => setTimeout(() => {
  document.getElementById('add-input').value = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
  document.getElementById('add-form').requestSubmit();
}, 300));
