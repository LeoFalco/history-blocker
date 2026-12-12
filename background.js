import { isBlocked } from './match.js';

chrome.history.onVisited.addListener(async ({ url }) => {
  const { domains = [] } = await chrome.storage.sync.get('domains');
  if (isBlocked(url, domains)) chrome.history.deleteUrl({ url });
});

chrome.action.onClicked.addListener(() => chrome.runtime.openOptionsPage());
