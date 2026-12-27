// Channels you do not want to see on YouTube: { id: "@name" or "/channel/UC..", name }.
const low = x => String(x ?? '').normalize('NFC').trim().toLowerCase();
/** "/@Name/videos" -> "@name", "/channel/UC123" -> "/channel/uc123". Nothing for any other link. */
export function channelId(href) {
  let p = String(href ?? ''); try { p = decodeURIComponent(new URL(p, 'https://www.youtube.com').pathname); } catch { return ''; }
  return low(/^\/(@[^/?#]+)/.exec(p)?.[1] ?? /^\/(?:channel|c|user)\/[^/?#]+/.exec(p)?.[0] ?? '');
}
/** Not every video on a page has a link to its channel. Then the name decides. */
export const isChannel = (c, x) => c.id && x.id && (c.id[0] === '@') === (x.id[0] === '@') ? c.id === x.id : !!c.name && low(c.name) === low(x.name);
/** Everything in the storage passes here: only what can be a channel stays, and each one once. */
export function cleanChannels(v) {
  const out = []; for (const x of Array.isArray(v) ? v : []) {
    if (!x || typeof x !== 'object' || typeof x.name !== 'string') continue;
    const c = { id: channelId((String(x.id ?? '')[0] === '@' ? '/' : '') + (x.id ?? '')), name: x.name.trim().slice(0, 100) };
    if (c.name && out.length < 2000 && !out.some(y => isChannel(y, c))) out.push(c);
  } return out;
}
/** What viewers wrote for a video, from DeArrow: a title and a moment for the picture. Only what other viewers did not vote away. */
export function honest(x) {
  const good = l => { const y = Array.isArray(l) ? l[0] : null; return y && !y.original && (y.locked || y.votes >= 0) ? y : null; }, t = good(x?.titles), p = good(x?.thumbnails);
  // A ">" in front of a word only tells other programs to leave its capitals alone.
  const title = typeof t?.title === 'string' ? t.title.replace(/(^|\s)>(?=\S)/g, '$1').trim().slice(0, 200) : '';
  return title || Number.isFinite(p?.timestamp) ? { title, at: Number.isFinite(p?.timestamp) ? p.timestamp : null, len: +x.videoDuration || 0 } : null;
}
/** "1:02:03" -> 3723 */
export const seconds = s => /^\s*\d{1,3}(:\d\d){1,2}\s*$/.test(s ?? '') ? s.trim().split(':').reduce((n, x) => n * 60 + +x, 0) : 0;
/** YouTube itself keeps three pictures of every video, at a quarter, half and three quarters. The one closest to the moment viewers chose. */
export const still = (at, len) => len > 0 ? Math.min(3, Math.max(1, Math.round(at / len * 4))) : 2;
