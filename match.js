// "exemplo.com" também bloqueia subdomínios como "www.exemplo.com".
export function isBlocked(url, domains) {
  let host;
  try { host = new URL(url).hostname; } catch { return false; }
  return domains.some(d => host === d || host.endsWith('.' + d));
}

export function hostOf(url) {
  try {
    const u = new URL(url);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
    return u.hostname.replace(/^www\./, '');
  } catch { return null; }
}

// Aceita "youtube.com", "www.youtube.com" ou um link colado inteiro.
export function normalizeDomain(input) {
  let s = input.trim().toLowerCase();
  if (!s) return null;
  if (!/^[a-z]+:\/\//.test(s)) s = 'https://' + s;
  const host = hostOf(s);
  return host && /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(host) ? host : null;
}

// Agrupa itens do histórico por site, do mais recente ao mais antigo, sem os já bloqueados.
export function groupRecent(items, blocked) {
  const sites = new Map();
  for (const { url, visitCount = 1, lastVisitTime = 0 } of items) {
    const host = hostOf(url);
    if (!host || isBlocked(url, blocked)) continue;
    const s = sites.get(host) ?? { host, visits: 0, last: 0 };
    s.visits += visitCount;
    s.last = Math.max(s.last, lastVisitTime);
    sites.set(host, s);
  }
  return [...sites.values()].sort((a, b) => b.last - a.last);
}
