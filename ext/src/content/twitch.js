// Twitch, in the page itself: gives the worker of the player its extra code, and gets a new ticket for a stream when that asks for one.
import { cleanRules, RULES, tools, work } from '../../lib/twitch.js';
(() => {
  if (self.__umbraTw) return; Object.defineProperty(self, '__umbraTw', { value: 1 });
  let on = true; const name = 'x' + crypto.randomUUID(), line = new BroadcastChannel(name), get = self.fetch, R = { ...RULES }, code = () => `{const R=${JSON.stringify(R)};(${work})((${tools})(R),${JSON.stringify(name)},R,${on})}\n`; let last = null;
  const ops = b => { const x = JSON.parse(b); return Array.isArray(x) ? x : [x]; }, tell = what => document.dispatchEvent(new CustomEvent('umbra-tw', { detail: what }));
  self.fetch = new Proxy(get, { apply(f, self, a) {
    try { const u = String(a[0]?.url ?? a[0]), b = a[1]?.body; if (u.startsWith(R.ticket) && typeof b === 'string' && b.includes(R.ask)) { const op = ops(b).find(x => x.variables?.isLive && x.variables.login); if (op) last = { u, op, headers: Object.fromEntries(new Headers(a[1].headers)) }; } } catch { }
    return Reflect.apply(f, self, a);
  } });
  line.onmessage = async ({ data: m }) => {
    if ('wait' in m) tell(m.wait ? 'wait' : 'go'); if (m.tell) tell(m.tell); if (m.hello) line.postMessage({ on, rules: R });
    if (!m.ask) return; const no = () => line.postMessage({ re: m.ask }); if (!last) return no();
    try {
      const headers = { ...last.headers }, variables = { ...last.op.variables, login: m.login, ...(m.type ? { playerType: m.type[0], platform: m.type[1] } : {}) }; if (m.other && !headers.authorization) headers['device-id'] = crypto.randomUUID().replaceAll('-', '');
      const x = await (await get(last.u, { method: 'POST', headers, body: JSON.stringify({ ...last.op, variables }), signal: AbortSignal.timeout(2500) })).json(), k = (Array.isArray(x) ? x[0] : x).data[R.field]; line.postMessage({ re: m.ask, value: k.value, sig: k.signature });
    } catch { no(); }
  };
  document.addEventListener('umbra-tw-set', e => { try { const x = JSON.parse(e.detail), rules = x.rules && cleanRules(x.rules); on = x.on === true; if (rules) Object.assign(R, rules); line.postMessage({ on, rules }); } catch { } });
  self.Worker = new Proxy(self.Worker, { construct(W, a, n) {
    try { if (String(a[0]).startsWith('blob:')) { const q = new XMLHttpRequest(); q.open('GET', String(a[0]), false); q.send(); if (R.worker.some(w => q.responseText.toLowerCase().includes(w))) return Reflect.construct(W, [URL.createObjectURL(new Blob([code(), q.responseText], { type: 'text/javascript' })), ...a.slice(1)], n); } } catch { }
    return Reflect.construct(W, a, n);
  } });
})();
