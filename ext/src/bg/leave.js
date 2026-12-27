// Takes you away from a page that does not want to let you go. The warning takes its place.
import { api, hostOf } from '../../lib/shared.js';
const wait = ms => new Promise(y => setTimeout(y, ms));
/** host: where the tab is now. may: is it still needed? */
export async function leave(id, to, host, may) {
  // A page that opens a message box at once keeps every script waiting, so do not wait long for the answer.
  const [r] = await Promise.race([wait(400).then(() => []), api.scripting.executeScript({ target: { tabId: id }, injectImmediately: true, args: [to, host], func: (to, host) => { if (location.hostname.replace(/\.$/, '') === host) location.replace(to); return 1; } }).catch(() => [])]);
  // A page can hold that back. Then the browser itself does it. Its answer can stay away as long as a message box is open, so do not wait for that.
  const still = async () => { const tab = await api.tabs.get(id).catch(() => null); return tab && !tab.url?.startsWith(chrome.runtime.getURL('')) && hostOf(tab.url ?? '') === host && await may() ? tab : null; };
  for (const ms of [r ? 400 : 0, 800, 1500]) { await wait(ms); if (!await still()) return; api.tabs.update(id, { url: to }).catch(() => {}); }
  // One message box after the other can keep the tab from leaving. Then the warning gets a tab of its own, and the stuck one closes.
  await wait(2000); const tab = await still(); if (!tab) return;
  await api.tabs.create({ url: to, windowId: tab.windowId, index: tab.index + 1, active: tab.active }).catch(() => {}); await api.tabs.remove(id).catch(() => {});
}
