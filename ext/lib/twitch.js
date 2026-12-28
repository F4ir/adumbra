// Ads in live streams on Twitch. They are inside the stream itself: the list of video parts gets ad parts between the real ones.
// Whether a connection gets an ad is decided for each connection, so Adumbra looks for one without. The real parts have the same time everywhere, so the player does not notice the change.
// What Adumbra has to know about Twitch. When Twitch changes something, a new set comes in by itself (bg/twitch.js), without a new version of Adumbra. Only words to look for, never code.
export const RULES = {
  ads: ['twitch-stitched-ad', 'stitched-ad-', 'X-TV-TWITCH-AD'], live: ['live'], // the marks of an ad in the list, and the name of a real part
  list: 'https://usher.ttvnw.net/', path: '/channel/hls/', worker: ['ivs', 'wasmworker'], // the list of qualities, and how to know the worker of the player
  ticket: 'https://gql.twitch.tv/gql', ask: 'PlaybackAccessToken', field: 'streamPlaybackAccessToken', types: [], // a new ticket, and other kinds of players to try
  off: false,
};
/** The number of the set above. Every new set gets a higher one. */
export const MADE = 1;
/** A set that came in: complete, small, and only with addresses of Twitch. Otherwise null. */
export const cleanRules = x => {
  if (!x || typeof x !== 'object') return null; const word = (v, n = 80) => typeof v === 'string' && v.length > 1 && v.length <= n && /^[\x20-\x7e]+$/.test(v), words = v => Array.isArray(v) && v.length > 0 && v.length <= 20 && v.every(w => word(w)), home = v => word(v, 200) && /^https:\/\/([\w-]+\.)+(ttvnw\.net|twitch\.tv)\//.test(v);
  const { ads, live, list, path, worker, ticket, ask, field, types, off } = x; if (![ads, live, worker].every(words) || ![list, ticket].every(home) || ![path, ask, field].every(v => word(v)) || !/^\w+$/.test(field) || typeof off !== 'boolean' || !Array.isArray(types) || types.length > 10 || !types.every(t => Array.isArray(t) && t.length === 2 && t.every(w => word(w, 40)))) return null;
  return { ads, live, list, path, worker, ticket, ask, field, types, off };
};
// Both functions are also sent as text to the player's own worker. They may not use anything from outside themselves.
export function tools(R) {
  /** Reads a list of video parts. */
  const parse = text => {
    const segs = [], next = [], keep = []; let seq = 0, target = 6, version = 3, map = '', at = NaN, dur = 0, live = true, m;
    for (const raw of text.split('\n')) {
      const l = raw.trim(); if (!l) continue;
      if (l[0] !== '#') { segs.push({ seq: seq + segs.length, at, dur, live, map, url: l }); at += dur * 1000; }
      else if (m = /^#EXTINF:([\d.]+),?(.*)/.exec(l)) { dur = +m[1]; live = !m[2] || R.live.some(w => m[2].startsWith(w)); }
      else if (m = /^#EXT-X-PROGRAM-DATE-TIME:(.+)/.exec(l)) at = Date.parse(m[1]);
      else if (m = /^#EXT-X-MEDIA-SEQUENCE:(\d+)/.exec(l)) seq = +m[1];
      else if (m = /^#EXT-X-TARGETDURATION:(\d+)/.exec(l)) target = +m[1];
      else if (m = /^#EXT-X-VERSION:(\d+)/.exec(l)) version = +m[1];
      else if (l.startsWith('#EXT-X-MAP:')) map = l;
      else if (l.startsWith('#EXT-X-TWITCH-PREFETCH:')) next.push(l);
      else if (/^#EXT-X-TWITCH-(ELAPSED|TOTAL)-SECS:/.test(l) || l === '#EXT-X-ENDLIST' || /^#EXT-X-DATERANGE:.*CLASS="(timestamp|twitch-session)"/.test(l)) keep.push(l);
    }
    // Without the mark of an ad every part counts as real, whatever its name is. But it is odd, and then Adumbra looks for new rules.
    const odd = segs.some(s => !s.live) && !R.ads.some(w => text.includes(w)); if (odd) for (const s of segs) s.live = true;
    return { odd, segs, next, keep, target, version, ad: segs.some(s => !s.live), running: segs.length > 0 && !segs.at(-1).live };
  };
  /** The qualities of a stream. */
  const variants = text => {
    const out = [], lines = text.split('\n').map(x => x.trim());
    for (let i = 0; i < lines.length; i++) { if (!lines[i].startsWith('#EXT-X-STREAM-INF:')) continue; const g = n => new RegExp('[:,]' + n + '=("[^"]*"|[^,]*)').exec(lines[i])?.[1].replaceAll('"', '') ?? ''; let k = i + 1; while (lines[k]?.startsWith('#')) k++; if (!lines[k]) continue; const codec = g('CODECS').split(',')[0].slice(0, 4); out.push({ key: [g('RESOLUTION'), Math.round(+g('FRAME-RATE') || 0), codec].join(), codec, size: +g('BANDWIDTH') || 0, url: lines[k] }); }
    return out;
  };
  /** The same quality on another connection, or the one that is closest. */
  const pick = (list, v) => list.find(x => x.key === v.key) ?? list.filter(x => x.codec === v.codec && x.key[0] !== ',').sort((a, b) => Math.abs(a.size - v.size) - Math.abs(b.size - v.size))[0];
  const known = (st, at) => st.done.find(d => Math.abs(d.at - at) < 400);
  /** Remembers what the player got, with the number each part has there. */
  const note = (st, p) => { for (const s of p.segs) if (!known(st, s.at) && !(s.at <= (st.done.at(-1)?.at ?? -Infinity))) st.done.push({ at: s.at, seq: s.seq, end: s.at + s.dur * 1000, cut: false }); st.done.splice(0, st.done.length - 200); };
  /** The list for the player: only real parts, numbered on from what it already has. */
  const render = (st, p) => {
    const real = p.segs.filter(s => s.live && Number.isFinite(s.at)), out = [];
    for (const s of real) {
      let d = known(st, s.at); const last = st.done.at(-1);
      if (!d) { if (last && s.at < last.at) continue; st.done.push(d = { at: s.at, seq: last ? last.seq + 1 : s.seq, end: s.at + s.dur * 1000, cut: !!last && Math.abs(s.at - last.end) > 1000 }); }
      if (out.length && d.seq !== out.at(-1).d.seq + 1) out.length = 0; // a hole in the numbers: only what comes after it
      out.push({ s, d });
    }
    st.done.splice(0, st.done.length - 200);
    const first = out[0]?.d.seq ?? (st.done.at(-1)?.seq ?? -1) + 1, gone = (st.gone ?? 0) + st.done.filter(d => d.cut && !d.passed && d.seq < first).reduce((n, d) => (d.passed = true, n + 1), 0); st.gone = gone;
    const lines = ['#EXTM3U', '#EXT-X-VERSION:' + Math.max(p.version, real.some(s => s.map) ? 6 : 3), '#EXT-X-TARGETDURATION:' + p.target, '#EXT-X-MEDIA-SEQUENCE:' + first, ...(gone ? ['#EXT-X-DISCONTINUITY-SEQUENCE:' + gone] : []), ...p.keep.filter(l => l !== '#EXT-X-ENDLIST')]; let map = '';
    for (const { s, d } of out) { if (d.cut) lines.push('#EXT-X-DISCONTINUITY'); if (s.map !== map) { map = s.map; if (map) lines.push(map); } lines.push('#EXT-X-PROGRAM-DATE-TIME:' + new Date(s.at).toISOString(), `#EXTINF:${s.dur.toFixed(3)},live`, s.url); }
    if (out.length && out.at(-1).s === p.segs.at(-1)) lines.push(...p.next); if (p.keep.includes('#EXT-X-ENDLIST')) lines.push('#EXT-X-ENDLIST');
    return lines.join('\n') + '\n';
  };
  return { parse, variants, pick, note, render };
}
/** Runs inside the worker of the player, before the player's own code. */
export function work(T, name, R, on) {
  const line = new BroadcastChannel(name), get = self.fetch.bind(self), asked = new Map(), where = new Map(), all = [];
  line.onmessage = ({ data: m }) => { if ('on' in m) { on = m.on; if (m.rules) Object.assign(R, m.rules); } else if (m.re) { asked.get(m.re)?.(m); asked.delete(m.re); } };
  line.postMessage({ hello: 1 }); // the rules can have changed while this worker started
  const token = (login, n) => new Promise(y => { const ask = crypto.randomUUID(); asked.set(ask, y); line.postMessage({ ask, login, other: n % 2 === 1, type: R.types.length ? R.types[n % R.types.length] : null }); setTimeout(() => { asked.delete(ask); y(null); }, 3000); });
  const text = async u => { const r = await get(u, { signal: AbortSignal.timeout(4000) }); if (!r.ok) throw new Error(String(r.status)); return r.text(); };
  const answer = (t, u) => { const r = new Response(t, { status: 200, headers: { 'content-type': 'application/vnd.apple.mpegurl' } }); Object.defineProperty(r, 'url', { value: u }); return r; };
  const say = (st, wait) => { if (st.wait !== wait) { st.wait = wait; line.postMessage({ wait }); } };
  const tell = (st, what) => { if (!st[what]) { st[what] = true; line.postMessage({ tell: what }); } };
  // One more connection to the same stream. Only good when there is no ad in it.
  const once = async (st, v, n) => {
    const k = await token(st.login, n); if (!k?.value) return null;
    const u = new URL(st.url); u.searchParams.set('token', k.value); u.searchParams.set('sig', k.sig); u.searchParams.set('p', String(Math.floor(Math.random() * 1e7))); if (u.searchParams.has('play_session_id')) u.searchParams.set('play_session_id', crypto.randomUUID().replaceAll('-', ''));
    const list = T.variants(await text(u.href)), x = T.pick(list, v); if (!x) return null; const t = await text(x.url), p = T.parse(t); return p.segs.length && !p.ad ? { list, t, p } : null;
  };
  // Twice right away, after that now and then for as long as the ad runs.
  const fresh = (st, v) => st.busy ??= (async () => {
    for (let i = 0; i < 2 && on; i++) { if (st.tries > 9 || Date.now() < st.next) return null; const n = st.tries++; if (n >= 1) st.next = Date.now() + 3500; const f = await once(st, v, n).catch(() => null); if (f) return f; }
    return null;
  })().finally(() => { st.busy = null; });
  const play = async (st, v, u, args) => {
    let r, t; const own = async () => { st.src = null; r = await get(...args); t = r.ok ? await r.clone().text() : ''; return r.ok; };
    if (st.src) try { t = await text(T.pick(st.src, v).url); } catch { st.touched = true; if (!await own()) return r; } else if (!await own()) return r;
    let p = T.parse(t); if (!p.segs.length) return st.src ? answer(t, u) : r; if (p.odd) tell(st, 'odd');
    if (p.running) { const f = await fresh(st, v); if (f) { st.src = f.list; ({ t, p } = f); if (st.done.length) st.touched = true; } } else { st.tries = 0; st.next = 0; }
    if (!p.ad && !st.touched) { T.note(st, p); say(st, false); return st.src ? answer(t, u) : r; }
    st.touched = true; say(st, p.running);
    // With nothing new in the list the player asks again right away, many times a second.
    if (p.running) { const rest = st.asked + 1000 - Date.now(); if (rest > 0) await new Promise(y => setTimeout(y, rest)); st.asked = Date.now(); }
    return answer(T.render(st, p), u);
  };
  self.fetch = async function (a, b) {
    const u = String(a?.url ?? a);
    if (u.startsWith(R.list) && !self.umbraSeen) { self.umbraSeen = true; line.postMessage({ tell: 'seen' }); }
    const live = on && u.startsWith(R.list) && u.includes(R.path) && /\/([\w-]+)\.m3u8/.exec(u);
    if (live) {
      for (const x of all) say(x, false);
      const r = await get(...arguments);
      try { if (r.ok) { const st = { url: u, login: live[1].toLowerCase(), done: [], tries: 0, next: 0, touched: false, src: null, wait: false, asked: 0 }; for (const v of T.variants(await r.clone().text())) where.set(v.url, { st, v }); all.push(st); if (all.length > 4) { const old = all.shift(); for (const [k, x] of where) if (x.st === old) where.delete(k); } } } catch { }
      return r;
    }
    // Turned off while watching: a stream that already got other numbers keeps them, otherwise it would stop.
    const w = where.get(u); if (!w || (!on && !w.st.touched && !w.st.src)) return get(...arguments);
    // Whatever goes wrong here: then the player gets what it asked for.
    try { return await play(w.st, w.v, u, arguments); } catch { return get(...arguments); }
  };
}
