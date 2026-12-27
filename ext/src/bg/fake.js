// Stops you before you type a password on a site that pretends to be another one, see lib/fake.js.
import { api, hostOf, inList, isOn } from '../../lib/shared.js';
import { fake, home } from '../../lib/fake.js';
import { leave } from './leave.js';
import { allowed } from './rules.js';
import { getCfg } from './state.js';
// Many of these sites show a page of their own the first time, and send you on at once after that. Then you end up at another address and never see theirs.
const via = new Map(), last = new Map(), web = u => /^https?:/.test(u ?? '');
const fine = async (host, tab) => { const c = await getCfg(); return !c.fake || !isOn(c) || inList(host, [...c.off, ...c.soft, ...c.fakeOk, ...c.grabOk]) || await allowed(host, tab); };
// You typed an address, used a bookmark or went back. Anything else right after a fake site, before its warning is there, was done by that site. The browser only sometimes says that a script did it.
const HAND = ['typed', 'auto_bookmark', 'generated', 'keyword', 'reload', 'start_page'], byHand = d => HAND.includes(d.transitionType) || !!d.transitionQualifiers?.some(q => q === 'forward_back' || q === 'from_address_bar');
// Which of them had a page of their own since the browser started. A company that only sends you on to its real site is never in here.
const shown = async () => (await api.storage.session.get('shown')).shown ?? [], show = async host => { const l = await shown(); if (!l.includes(host)) await api.storage.session.set({ shown: [...l, host].slice(-100) }); };
export const watchFake = () => {
  api.webNavigation.onBeforeNavigate.addListener(d => { if (!d.frameId && d.documentLifecycle !== 'prerender') via.delete(d.tabId); });
  api.webRequest.onBeforeRedirect.addListener(d => {
    const host = hostOf(d.url), to = hostOf(d.redirectUrl); if (d.tabId < 0 || d.documentLifecycle === 'prerender' || !web(d.url) || !web(d.redirectUrl) || host === to || !fake(host)) return;
    // Ask now: as soon as the next site opens, "Open anyway" is over.
    via.set(d.tabId, { url: d.url, host, ok: fine(host, d.tabId).catch(() => true) });
  }, { urls: ['<all_urls>'], types: ['main_frame'] });
  api.tabs.onRemoved.addListener(id => { via.delete(id); last.delete(id); });
  api.webNavigation.onCommitted.addListener(d => {
    // A page the browser prepares behind your back is not the one you are looking at.
    if (d.frameId || d.documentLifecycle === 'prerender') return;
    const id = d.tabId, host = hostOf(d.url), sent = via.get(id), was = last.get(id); via.delete(id); last.delete(id); if (!host || !web(d.url)) return;
    const self = !!fake(host), x = self ? { url: d.url, host, ok: fine(host, id).catch(() => true) } : sent ?? (was && !byHand(d) ? was : null); if (!x) return;
    last.set(id, x); if (self) show(host).catch(() => {}); warn(d, host, x, x === sent && home(x.host, host)).catch(() => {});
  });
};
// Only once the site opens: what a rule already stopped, such as an IP grabber, keeps its own warning. And only at this one moment, otherwise the fake site can stay behind in your history and "back" brings you there again.
async function warn(d, host, x, real) {
  if (await x.ok || real && !(await shown()).includes(x.host)) return;
  await leave(d.tabId, chrome.runtime.getURL('blocked.html') + '?fake#' + x.url, host, async () => last.get(d.tabId) === x && !await allowed(host, d.tabId));
}
