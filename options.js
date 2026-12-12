import { parseDomains } from './match.js';

const box = document.getElementById('domains');
const { domains = [] } = await chrome.storage.sync.get('domains');
box.value = domains.join('\n');

document.getElementById('save').onclick = async () => {
  await chrome.storage.sync.set({ domains: parseDomains(box.value) });
  document.getElementById('status').textContent = 'Salvo.';
};
