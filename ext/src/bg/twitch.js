// Keeps the part for Twitch working: fetches its rules often, and at once when the page says something is wrong. The same idea as for YouTube.
import { api } from '../../lib/shared.js';
import { LIVE } from '../../lib/links.js';
import { genuine } from '../../lib/renew.js';
import { cleanRules, MADE, RULES } from '../../lib/twitch.js';
import { getCfg } from './state.js';
import { get, line } from './updates.js';
import { saved } from './saved.js';

const MIN = 60000;
export const twState = async () => await saved('tw') ?? {};
const put = async o => { const s = { ...await twState(), ...o }; await api.storage.local.set({ tw: s }); return s; };
// Signed by the maker, and never an older set than the one that is here.
export const checkTwitch = () => line(async () => {
  let x; try { x = JSON.parse(await get(LIVE + 'twitch.json')); } catch (e) { if (e instanceof SyntaxError) throw new Error('rules'); throw e; }
  const r = cleanRules(x?.rules), old = await twState(), n = Math.max(MADE, old.n ?? 0);
  if (!r || !Number.isInteger(x.n) || !await genuine('umbra twitch\n' + x.n + '\n' + JSON.stringify(x.rules), x.sig)) throw new Error('rules');
  if (x.n <= n) return put({ checked: Date.now() });
  const same = JSON.stringify(old.n > MADE ? old.r : RULES) === JSON.stringify(r);
  return put({ n: x.n, r, checked: Date.now(), ...(same ? {} : { changed: Date.now(), calm: 0 }) });
});
let busy;
// why: ad = something in the stream that Adumbra does not know, stuck = the stream stands still.
export async function twTrouble(why) {
  const was = await twState(), s = await put({ [why]: Date.now() }), c = await getCfg();
  if (c.updates && !(Date.now() - (s.checked ?? 0) < 15 * MIN)) { busy ??= checkTwitch().catch(() => put({ checked: Date.now() - 10 * MIN })).finally(() => { busy = undefined; }); const n = await busy; if (n?.changed > Date.now() - MIN) return { again: true }; }
  // Nothing newer: then Adumbra stays out of the way for six hours, so the streams keep playing. Only after the second time, one time can be the connection.
  if (why === 'stuck' && !(was.calm > Date.now()) && Date.now() - (was.stuck ?? 0) < 60 * MIN) { await put({ calm: Date.now() + 360 * MIN }); return { again: true }; }
  return {};
}
export const twFine = async () => { const s = await twState(); if (!(Date.now() - (s.ok ?? 0) < 5 * MIN)) await put({ ok: Date.now() }); };
