// A page that says your computer has a virus and that you have to call, see lib/scare.js. The page script found it, here you are taken away from it.
import { api, hostOf, inList, isOn } from '../../lib/shared.js';
import { REAL } from '../../lib/scare.js';
import { leave } from './leave.js';
import { allowed } from './rules.js';
import { count } from './tabs.js';
import { getCfg } from './state.js';
const seen = async () => (await api.storage.session.get('scared')).scared ?? [], busy = new Set();
export async function scared(m, s) {
  const id = s.tab.id, now = await api.tabs.get(id).catch(() => s.tab), at = hostOf(now.url ?? ''), from = s.url && hostOf(s.url) || hostOf(s.origin ?? ''), host = s.frameId ? at : at || from, c = await getCfg();
  if (!c.scare || !isOn(c)) return { free: true };
  for (const h of new Set([host, from])) if (h && (inList(h, [...c.off, ...c.soft, ...c.scareOk, ...REAL]) || await allowed(h, id))) return { free: true };
  // A small part of another page, such as a bad ad: only that part goes away.
  if (s.frameId && (+m.w || 0) * (+m.h || 0) < .6 * (now.width ?? 0) * (now.height ?? 0)) { count('m'); return { left: false }; }
  if (busy.has(id)) return { left: true }; busy.add(id);
  const l = await seen(); if (host && !l.includes(host)) await api.storage.session.set({ scared: [...l, host].slice(-100) });
  // Do not make the page wait for this.
  leave(id, chrome.runtime.getURL('blocked.html') + '?scare#' + (at ? now.url : host ? s.origin + '/' : ''), at, async () => !await allowed(host, id)).catch(() => {}).finally(() => busy.delete(id)); return { left: true };
}
/** Did this really happen? A page can send you to the warning with any name in it. */
export const wasScared = async host => !!host && (await seen()).includes(host);
