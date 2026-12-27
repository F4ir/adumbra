// The extra choices for YouTube, all off until you turn them on: titles, the number of dislikes, channels you do not want to see, and repeating a part.
import { channelId, isChannel, seconds, still } from '../../lib/channels.js';
import { tell } from './tell.js';
const CARD = 'ytd-video-renderer,yt-lockup-view-model,ytd-rich-item-renderer,ytd-grid-video-renderer,ytd-compact-video-renderer,ytd-playlist-video-renderer,ytd-channel-renderer';
const TITLE = 'h3 a span[role=text],a#video-title yt-formatted-string,a#video-title-link yt-formatted-string,span#video-title', SHOW = 'ytd-watch-metadata h1 yt-formatted-string';
export const css = `.umbra-title{overflow-wrap:anywhere}[data-umbra-was]{display:none!important}[data-umbra-gone]{display:none!important}
ytd-watch-metadata button:has(>.umbra-no){width:auto!important;padding:0 14px 0 10px!important;gap:6px!important}.umbra-no{font:500 14px/1 Roboto,system-ui,sans-serif;pointer-events:none}
.umbra-loop{color:#fff}.umbra-loop svg{pointer-events:none}.umbra-loop[data-at="1"] svg{color:#c4adff}.umbra-loop[data-at="2"] svg{color:#a37bff}.umbra-part{position:absolute;top:-3px;bottom:-3px;box-sizing:border-box;border:2px solid #fff;border-radius:2px;background:rgba(163,123,255,.45);pointer-events:none;z-index:42;min-width:4px}`;

/** cfg: the YouTube settings, player: the player on screen, videoId: the video in the address, busy: an ad is playing. */
export function more({ cfg, player, videoId, busy }) {
  const $ = (s, r = document) => r.querySelector(s), W = { nl: { hide: n => `${n} niet meer tonen`, gone: n => `Je ziet geen video's meer van ${n}.`, back: 'Terug', bad: 'Dat lukte niet. Ververs de pagina en probeer het opnieuw.', no: 'Schatting van Return YouTube Dislike', loop: ['Stukje herhalen: klik bij het begin', 'Stukje herhalen: klik bij het eind', 'Stop met herhalen'], said: ['Herhalen staat uit.', 'Begin gekozen. Klik nog een keer bij het eind.', 'Dit stukje wordt herhaald.'] },
    en: { hide: n => `Never show ${n}`, gone: n => `You will not see videos of ${n} any more.`, back: 'Undo', bad: 'That did not work. Reload the page and try again.', no: 'Estimate by Return YouTube Dislike', loop: ['Repeat a part: click at the start', 'Repeat a part: click at the end', 'Stop repeating'], said: ['Repeating is off.', 'Start chosen. Click again at the end.', 'This part repeats now.'] } }, T = new Proxy({}, { get: (_, k) => W[cfg.nl ? 'nl' : 'en'][k] }); // the language can change while the page is open
  const el = (n, style, text) => { const e = document.createElement(n); if (style) e.style.cssText = style; if (text) e.textContent = text; return e; };
  const box = style => { const e = el('div', 'all:initial;' + style), r = e.attachShadow({ mode: 'closed' }); return [e, r]; }, FONT = 'font:500 13px/1.35 system-ui,sans-serif;';
  let dead = false, dirty = true;

  // One line of questions, so a long page does not send fifty at once. Every answer is kept for as long as the page is open.
  const line = [], kept = new Map(); let now = 0;
  const next = () => { while (now < 4 && line.length && !dead) { now++; const [f, y] = line.shift(); f().catch(() => null).then(r => { now--; y(r); next(); }); } };
  const once = (key, f) => { if (kept.size > 3000) kept.clear(); let p = kept.get(key); if (!p) { p = new Promise(y => { line.push([f, y]); next(); }); kept.set(key, p); p.then(r => { if (r === null) setTimeout(() => kept.delete(key), 30000); }); } return p; };
  // YouTube itself tells who made a video and what they called it, also when it shows a translation.
  const facts = id => once('o' + id, async () => { const r = await fetch('/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + id), { credentials: 'omit', signal: AbortSignal.timeout(8000) }); return r.ok ? r.json() : r.status < 500 && r.status !== 429 ? {} : null; });
  // DeArrow only gets the first 4 characters of a scrambled video id, so it cannot see what you watch.
  const viewers = async id => {
    const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(id)))].slice(0, 2).map(b => b.toString(16).padStart(2, '0')).join('');
    return (await once('d' + h, () => tell({ what: 'titles', prefix: h })))?.[id] ?? null;
  };

  // Titles and pictures. The words of YouTube stay where they are, only hidden: it still uses them itself.
  const cards = new Map();
  const back = (at, s) => { s.ours?.remove(); s.was?.removeAttribute('data-umbra-was'); if (s.img && s.img.src === s.pic) s.img.src = s.old; cards.delete(at); };
  const words = (s, title) => {
    if (!title || title === s.was.textContent.trim()) return; s.ours = el('span', '', title); s.ours.className = 'umbra-title'; s.was.after(s.ours); s.was.setAttribute('data-umbra-was', '');
  };
  const want = () => cfg.voice || cfg.titles;
  async function dress(at, id, was) {
    const s = { id, was, text: was.textContent.trim() }; cards.set(at, s); const right = () => !dead && cards.get(at) === s;
    const x = cfg.titles ? await viewers(id) : null; if (!right()) return;
    const title = x?.title || (cfg.voice ? (await facts(id))?.title : ''); if (!right()) return; words(s, title);
    const img = x && x.at !== null && at !== was ? $('yt-thumbnail-view-model img,ytd-thumbnail img', at) : null; if (!img) return;
    const len = x.len || seconds($('.ytBadgeShapeText,badge-shape,ytd-thumbnail-overlay-time-status-renderer', at)?.textContent), n = still(x.at, len), small = img.clientWidth * devicePixelRatio < 340;
    s.img = img; s.old = img.src; s.pic = `https://i.ytimg.com/vi/${id}/${small ? 'mq' : 'hq720_'}${n}.jpg`;
    // Not every video has them. YouTube then sends a small grey picture.
    const bad = e => { if (img.src !== s.pic) return; if (e.type === 'error' || img.naturalWidth <= 120) img.src = s.old; }; for (const k of ['error', 'load']) img.addEventListener(k, bad, { once: true }); img.src = s.pic;
  }
  const idOf = c => { const a = $('a[href*="/watch?"]', c), u = a && new URL(a.getAttribute('href'), location.origin); return !u || u.searchParams.has('list') && c.localName !== 'ytd-playlist-video-renderer' ? '' : u.searchParams.get('v') ?? ''; };
  const near = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.bottom > -200 && r.top < innerHeight + 700; };
  function titles() {
    // YouTube uses the same block again for another video, or takes our words out.
    for (const [at, s] of cards) if (!want() || !at.isConnected || !s.was.isConnected || s.was.textContent.trim() !== s.text || (at === s.was ? videoId() : idOf(at)) !== s.id || s.ours && !s.ours.isConnected) back(at, s);
    if (!want()) return;
    for (const c of document.querySelectorAll(CARD)) {
      if (cards.has(c) || c.localName === 'ytd-rich-item-renderer' || !near(c)) continue; const was = $(TITLE, c), id = was?.textContent.trim() && idOf(c); if (id) dress(c, id, was);
    }
    const h = location.pathname === '/watch' && $(SHOW), flexy = h && $('ytd-watch-flexy')?.getAttribute('video-id'); if (h && !cards.has(h) && h.textContent.trim() && (!flexy || flexy === videoId())) dress(h, videoId(), h);
  }

  // The number of dislikes. YouTube does not give it any more, so this is an estimate by Return YouTube Dislike.
  let voted = '', count = null;
  const short = n => new Intl.NumberFormat(cfg.nl ? 'nl' : 'en', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
  async function votes() {
    const id = !STORE && cfg.votes && location.pathname === '/watch' ? videoId() : ''; if (id !== voted) { voted = id; count = null; for (const x of document.querySelectorAll('.umbra-no')) x.remove(); if (id) { const r = await once('v' + id, () => tell({ what: 'votes', id })); if (voted === id && !dead) count = Number.isFinite(r?.no) ? r.no : null; } }
    if (count === null) return;
    for (const b of document.querySelectorAll('ytd-watch-metadata dislike-button-view-model button,ytd-watch-metadata #segmented-dislike-button button')) if (!$('.umbra-no', b)) { const n = el('span', '', short(count)); n.className = 'umbra-no'; n.title = T.no; b.append(n); }
  }

  // Channels you do not want to see.
  let no = [], gone = new Map(), hot = null, later, last;
  const whoOf = c => {
    if (c.localName === 'ytd-video-owner-renderer') { const a = $('ytd-channel-name a[href]', c); return a ? { id: channelId(a.getAttribute('href')), name: a.textContent.trim() } : null; }
    const all = [...c.querySelectorAll('a[href^="/@"],a[href^="/channel/"],a[href^="/c/"],a[href^="/user/"]')], a = all.find(x => x.textContent.trim() && !x.querySelector('img'));
    if (c.localName === 'ytd-channel-renderer') return { id: channelId($('a[href^="/"]', c)?.getAttribute('href')), name: $('#channel-title,ytd-channel-name #text', c)?.textContent.trim() ?? '' };
    const name = (a ?? $('yt-content-metadata-view-model [role=text],ytd-channel-name #text', c))?.textContent.trim() ?? ''; 
    // Made by two channels together: then only the picture of the first one is a link, and the name is that of both.
    return name || all.length ? { id: channelId((a ?? all[0])?.getAttribute('href')), name, vague: !a } : null;
  };
  // On a page of your own, or that of the channel itself, you went there on purpose.
  const mine = () => /^\/(playlist|feed\/(history|library|you|downloads)|@|channel\/|c\/|user\/)/.test(decodeURI(location.pathname));
  function channels() {
    const on = cfg.block && no.length && !mine();
    for (const [b, c] of gone) { const x = on && b.isConnected && whoOf(c); if (!x || !no.some(n => isChannel(n, x))) { b.removeAttribute('data-umbra-gone'); gone.delete(b); } }
    if (!on) return;
    for (const c of document.querySelectorAll(CARD)) { if (c.localName === 'ytd-rich-item-renderer' && $('yt-lockup-view-model', c)) continue; const b = c.closest('ytd-rich-item-renderer') ?? c; if (gone.has(b)) continue; const x = whoOf(c); if (x && no.some(n => isChannel(n, x))) { b.setAttribute('data-umbra-gone', ''); gone.set(b, c); } }
  }
  // One button that moves along with the mouse, the same as in your search results.
  const [tip, tipIn] = box('display:none;position:absolute;z-index:2147483000;'), eye = el('button');
  tipIn.append(el('style', '', `button{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:7px;height:30px;max-width:300px;padding:0 7px;border-radius:15px;cursor:pointer;background:#17141f;color:#cdbcff;border:1px solid #3a3350;${FONT}white-space:nowrap}span{display:none;overflow:hidden;text-overflow:ellipsis}button:hover span,button:focus-visible span{display:inline}button:hover{border-color:#8b5cf6;color:#f0edf8;padding-right:12px}button:focus-visible{outline:2px solid #8b5cf6;outline-offset:2px}svg{flex:none}`), eye);
  const NS = 'http://www.w3.org/2000/svg', draw = (size, d, view = 24) => { const s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path'); for (const [k, v] of Object.entries({ width: size, height: size, viewBox: `0 0 ${view} ${view}`, fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' })) s.setAttribute(k, v); p.setAttribute('d', d); s.append(p); return s; };
  eye.type = 'button'; eye.append(draw(16, 'M10.7 5.1A10.4 10.4 0 0 1 12 5c6.5 0 10 7 10 7a13 13 0 0 1-1.7 2.7M6.6 6.6A13 13 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2M2 2l20 20'), el('span'));
  const away = () => { clearTimeout(later); later = setTimeout(() => { tip.style.display = 'none'; hot = null; }, 350); };
  const over = e => {
    if (dead || !cfg.block) return; if (e.target === tip) { clearTimeout(later); return; } const c = e.target.closest?.(CARD + ',ytd-watch-metadata ytd-video-owner-renderer');
    // A video that starts to play under the mouse lies on top of its block.
    if (!c) { if (tip.style.display !== 'none') { if (e.target.closest?.('ytd-video-preview,#video-preview')) clearTimeout(later); else away(); } return; }
    const card = c.localName === 'ytd-rich-item-renderer' ? $('yt-lockup-view-model', c) ?? c : c, x = whoOf(card); if (!x?.name) return away();
    clearTimeout(later); const text = T.hide(x.name); if (hot?.card !== card || hot.x.name !== x.name) { hot = { card, x }; eye.setAttribute('aria-label', text); eye.lastChild.textContent = text; }
    const pic = $('yt-thumbnail-view-model,ytd-thumbnail', card), r = (pic ?? card).getBoundingClientRect();
    tip.style.top = (pic ? r.top + 6 : r.top - 34) + scrollY + 'px'; tip.style.left = r.left + (pic ? 6 : 0) + scrollX + 'px'; tip.style.display = 'block'; if (!tip.isConnected) document.documentElement.append(tip);
  };
  const save = async (x, on) => { const was = no; no = on ? [...was, x] : was.filter(n => !isChannel(n, x)); channels(); if ((await tell({ what: 'noChannel', id: x.id, name: x.name, on }))?.ok) return true; no = was; channels(); return false; };
  eye.addEventListener('click', async e => {
    if (!e.isTrusted || !hot) return; e.stopPropagation(); let { x, card } = hot; tip.style.display = 'none'; hot = null; last?.remove();
    const id = x.vague && idOf(card), saved = (async () => { if (id) { const f = await facts(id); if (f?.author_url && f.author_name) x = { id: channelId(f.author_url), name: f.author_name }; } return save(x, true); })();
    const [note, r] = box('position:fixed;left:20px;bottom:20px;z-index:2147483647;'), d = el('div', FONT + 'display:flex;gap:14px;align-items:center;max-width:min(420px,calc(100vw - 72px));padding:11px 16px;border-radius:12px;background:#17141f;color:#f0edf8;border:1px solid #8b5cf6;box-shadow:0 8px 30px rgba(0,0,0,.4)'), undo = el('button', 'all:unset;cursor:pointer;color:#b79bff;font-weight:600', T.back), say = el('span', 'overflow-wrap:anywhere', T.gone(x.name));
    last = note; d.setAttribute('role', 'status'); d.append(say, undo); r.append(d); document.documentElement.append(note); const end = setTimeout(() => note.remove(), 7000);
    undo.addEventListener('click', async y => { if (!y.isTrusted) return; clearTimeout(end); note.remove(); await saved; save(x, false); }); if (!await saved) { say.textContent = T.bad; undo.remove(); }
  });
  addEventListener('pointerover', over, { passive: true });

  // Repeating a part: first click is the start, second the end, third stops.
  let part = [], of = '', knob = null, mark = null, soon = 0, saidT = 0;
  const say = text => { const p = player(); if (!p) return; clearTimeout(saidT); $('.umbra-say')?.remove(); const t = el('div', '', text); t.className = 'umbra-toast umbra-say'; t.setAttribute('role', 'status'); p.append(t); saidT = setTimeout(() => t.remove(), 3500); };
  const show = () => { mark?.remove(); mark = null; if (!knob) return; knob.dataset.at = part.length; knob.setAttribute('aria-label', T.loop[part.length]); knob.title = T.loop[part.length]; };
  const stopLoop = () => { clearTimeout(soon); part = []; show(); };
  const press = e => {
    e.stopPropagation(); const v = $('video', player() ?? document); if (!v || !Number.isFinite(v.duration) || busy(player())) return; const t = v.currentTime;
    if (part.length === 2) stopLoop(); else if (!part.length) part = [t]; else if (Math.abs(t - part[0]) < .5) return; else part = [Math.min(part[0], t), Math.min(Math.max(part[0], t), v.duration - .4)];
    show(); say(T.said[part.length]); loop();
  };
  function loop() {
    const p = !STORE && cfg.loop && location.pathname === '/watch' ? player() : null, id = p ? videoId() : ''; if (id !== of) { of = id; if (part.length) stopLoop(); }
    if (!p) { knob?.remove(); knob = null; return; }
    if (!knob?.isConnected) { const at = $('.ytp-settings-button', p); if (!at) return; knob = el('button'); knob.type = 'button'; knob.className = 'ytp-button umbra-loop'; knob.append(draw(24, 'M17 3l3 3-3 3M4 11V9a3 3 0 0 1 3-3h13M7 21l-3-3 3-3M20 13v2a3 3 0 0 1-3 3H4')); knob.addEventListener('click', press); at.before(knob); show(); }
    const v = $('video', p); if (!part.length || !v || busy(p)) return;
    const bar = $('.ytp-progress-bar', p); if (bar && Number.isFinite(v.duration) && mark?.parentNode !== bar) { mark?.remove(); mark = el('div'); mark.className = 'umbra-part'; mark.style.left = part[0] / v.duration * 100 + '%'; mark.style.width = ((part[1] ?? part[0]) - part[0]) / v.duration * 100 + '%'; bar.append(mark); }
    if (part.length < 2) return; clearTimeout(soon); const again = () => { if (part.length === 2 && !dead) { v.currentTime = part[0]; if (v.ended) v.play().catch(() => {}); } };
    // Right at the end of the part. Who goes somewhere else in the video comes back to it as well.
    const left = (part[1] - v.currentTime) / (v.playbackRate || 1) * 1000; if (left <= 0 || v.currentTime < part[0] - 1) again(); else if (!v.paused && left < 300) soon = setTimeout(again, left);
  }

  let soonest = 0; const seen = new MutationObserver(() => { dirty = true; if (!soonest && cfg.block && no.length) soonest = requestAnimationFrame(() => { soonest = 0; if (!dead) channels(); }); }); seen.observe(document, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['href'] }); addEventListener('scroll', () => { dirty = true; }, { passive: true, capture: true });
  no = cfg.noChannels ?? [];
  return {
    looping: () => part.length === 2,
    tick() { if (dead) return; loop(); votes(); if (dirty) { dirty = false; titles(); channels(); } },
    /** A setting changed: look at every title again. */
    again(redo) { no = cfg.noChannels ?? []; if (redo) for (const [at, s] of cards) back(at, s); if (!cfg.votes) voted = '-'; if (!cfg.block) tip.style.display = 'none'; show(); dirty = true; this.tick(); },
    stop() { dead = true; seen.disconnect(); removeEventListener('pointerover', over); clearTimeout(soon); stopLoop(); knob?.remove(); tip.remove(); last?.remove(); for (const [at, s] of cards) back(at, s); for (const [b] of gone) b.removeAttribute('data-umbra-gone'); for (const x of document.querySelectorAll('.umbra-no,.umbra-say')) x.remove(); },
  };
}
