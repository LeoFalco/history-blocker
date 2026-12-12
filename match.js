// "exemplo.com" também bloqueia subdomínios como "www.exemplo.com".
export function isBlocked(url, domains) {
  let host;
  try { host = new URL(url).hostname; } catch { return false; }
  return domains.some(d => host === d || host.endsWith('.' + d));
}

export function parseDomains(text) {
  return text.split('\n').map(l => l.trim().toLowerCase()).filter(Boolean);
}
