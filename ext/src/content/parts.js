// Sponsors, intros and other parts of a YouTube video: colours on the bar, skipping, and a button to skip yourself.
// SponsorBlock only gets the first 4 characters of a scrambled video id, so it cannot see what you watch.
import { PARTS } from '../../lib/parts.js';
import { tell } from './tell.js';
const NAMES = {
  nl: { sponsor: 'Sponsor', selfpromo: 'Eigen reclame', interaction: 'Oproep om te abonneren', intro: 'Intro', outro: 'Aftiteling', preview: 'Vooruitblik', hook: 'Begroeting', filler: 'Opvulling', music_offtopic: 'Stuk zonder muziek' },
  en: { sponsor: 'Sponsor', selfpromo: 'Self promotion', interaction: 'Reminder to subscribe', intro: 'Intro', outro: 'Credits', preview: 'Preview', hook: 'Greeting', filler: 'Filler', music_offtopic: 'Part without music' },
};
export const css = `.umbra-bar{position:absolute;inset:0;pointer-events:none;z-index:41}.umbra-seg{position:absolute;top:0;height:100%;opacity:.8}.umbra-seg.umbra-poi{width:7px!important;margin-left:-3px;opacity:1}
.umbra-skip{all:unset;position:absolute;right:0;bottom:104px;z-index:60;display:flex;gap:16px;align-items:center;box-sizing:border-box;height:44px;padding:0 20px 0 22px;border-radius:22px 0 0 22px;background:rgba(0,0,0,.66);color:#fff;font:500 15px/1 Roboto,system-ui,sans-serif;white-space:nowrap;cursor:pointer;transition:opacity .2s,background .15s}.umbra-skip:hover{background:rgba(45,45,45,.94)}.umbra-skip:focus-visible{outline:2px solid #fff;outline-offset:-4px}.umbra-skip svg{width:16px;height:16px;fill:currentColor}
.ytp-autohide .umbra-skip.umbra-old{opacity:0;pointer-events:none}.ytp-fullscreen .umbra-skip{height:52px;border-radius:26px 0 0 26px;font-size:18px;bottom:132px}
.umbra-toast{position:absolute;left:50%;right:auto;bottom:88px;transform:translateX(-50%);z-index:2000;display:flex;gap:18px;align-items:center;width:max-content;max-width:calc(100% - 24px);box-sizing:border-box;padding:14px 24px;border-radius:26px;background:rgba(0,0,0,.78);box-shadow:none;color:#fff;font:400 16px/1.25 Roboto,system-ui,sans-serif}.umbra-toast button{all:unset;cursor:pointer;color:#c4adff;font-weight:500;white-space:nowrap}.umbra-toast button:focus-visible{outline:2px solid #c4adff;outline-offset:3px;border-radius:4px}.ytp-fullscreen .umbra-toast{font-size:19px;bottom:112px}
.umbra-small .umbra-skip{height:32px;font-size:12px;gap:8px;padding:0 10px 0 12px;bottom:56px}.umbra-small .umbra-toast{font-size:12px;padding:8px 14px;gap:10px;bottom:52px}.umbra-time{opacity:.75;margin-left:4px}`;
const OURS = '.umbra-bar,.umbra-seg,.umbra-skip,.umbra-toast,.umbra-time';

/** cfg: the YouTube settings, player: the player on screen, videoId: the video in the address, busy: an ad is playing, still: a part is being repeated, then nothing is skipped, found: tells the menu what is known. */
export function parts({ cfg, player, videoId, busy, found, still = () => false }) {
  const $ = (s, r = document) => r.querySelector(s), names = new Proxy({}, { get: (_, k) => NAMES[cfg.nl ? 'nl' : 'en'][k] }), mode = s => cfg.parts[s.c], clean = (what = OURS) => { for (const x of document.querySelectorAll(what)) x.remove(); };
  let known = [], segs = [], many = 0, dead = false, id = '?', last = '', tries = 0, tried = '', bar = null, drawn = '', button = null, on = null, since = 0, soon = 0, toastT = 0;
  clean();
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

  // Everything known about the video is fetched at once, so another choice in the settings counts right away.
  const pick = () => {
    clean('.umbra-bar,.umbra-time'); drawn = ''; hide(); segs = known.filter(s => mode(s) !== 'off');
    found(segs.length, [...new Set(known.map(s => s.c))].filter(c => cfg.parts[c] === 'off'));
  };
  const reset = () => { known = []; segs = []; drawn = ''; button = on = null; clean(); found(null); };
  // The small player in the corner keeps playing while the address is that of another page.
  const mini = () => !!$('ytd-app[miniplayer-is-active], ytd-miniplayer[active]'), current = () => { const now = videoId(); if (now) last = now; return now || (mini() ? last : ''); };
  const load = async () => {
    if (dead) return; const now = current(); if (now === id) return; id = now; if (tried !== now) tries = 0; tried = now; reset(); if (!now || !cfg.sponsor) return;
    const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(now)))].map(b => b.toString(16).padStart(2, '0')).join('');
    const list = await tell({ what: 'segments', prefix: h.slice(0, 4) }); if (id !== now || dead) return;
    // No answer: ask again, first soon and then once a minute.
    if (!Array.isArray(list)) { setTimeout(() => { if (id === now) { id = '?'; load(); } }, Math.min(6e4, 4000 * ++tries)); return; }
    tries = 0; known = (list.find(x => x?.videoID === now)?.segments ?? []).filter(s => Object.hasOwn(PARTS, s.category) && s.segment?.every(Number.isFinite)).map(s => ({ a: s.segment[0], b: s.segment[1], c: s.category, len: s.videoDuration, poi: s.category === 'poi_highlight', done: false, free: null, last: 0 })).filter(s => s.poi || s.b - s.a > 1).sort((x, y) => x.a - y.a); pick(); tick();
  };
  // The maker changed the video after it was marked, or this is still the video before: then the times are not right.
  const fits = (s, v) => s.len ? Math.abs(s.len - v.duration) <= 3 : s.b <= v.duration + 1;

  const draw = v => {
    const p = player(), line = $('.ytp-progress-bar', p); if (!line || !Number.isFinite(v.duration)) return;
    const key = id + '|' + Math.round(v.duration) + '|' + cfg.length; // Scripts of an older Adumbra that are still in the page can take the colours away.
    if (drawn === key && bar?.parentNode === line && bar.childElementCount === many) return;
    clean('.umbra-bar,.umbra-time'); drawn = key; bar = el('div', 'umbra-bar'); const list = segs.filter(s => fits(s, v));
    // Short ones on top, otherwise a long one hides them.
    for (const s of list.toSorted((x, y) => x.poi - y.poi || (y.b - y.a) - (x.b - x.a))) { const d = el('div', 'umbra-seg' + (s.poi ? ' umbra-poi' : '')); d.dataset.kind = s.c; d.style.background = PARTS[s.c][0]; d.style.left = s.a / v.duration * 100 + '%'; d.style.width = (Math.min(s.b, v.duration) - s.a) / v.duration * 100 + '%'; bar.append(d); }
    many = bar.childElementCount; line.append(bar);
    if (cfg.length) {
      let gone = 0, end = 0; for (const s of list) if (!s.poi && mode(s) !== 'bar') { gone += Math.max(0, Math.min(s.b, v.duration) - Math.max(s.a, end)); end = Math.max(end, s.b); }
      const n = Math.floor(v.duration - gone), two = x => String(x).padStart(2, '0'), at = $('.ytp-time-duration', p);
      if (gone >= 1 && at) at.after(el('span', 'umbra-time', `(${n >= 3600 ? Math.floor(n / 3600) + ':' + two(Math.floor(n % 3600 / 60)) : Math.floor(n / 60)}:${two(n % 60)})`));
    }
  };

  const hide = () => { button?.remove(); button = on = null; };
  const show = (s, v) => {
    if (on !== s || !button?.isConnected) {
      hide(); const p = player(); if (!p) return; on = s; since = Date.now(); button = el('button', 'umbra-skip'); button.type = 'button';
      button.append(el('span', '', s.poi ? cfg.nl ? 'Naar het beste moment' : 'Go to the best moment' : cfg.nl ? names[s.c] + ' overslaan' : 'Skip ' + names[s.c].toLowerCase()));
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), path = document.createElementNS(svg.namespaceURI, 'path'); svg.setAttribute('viewBox', '0 0 16 16'); svg.setAttribute('aria-hidden', 'true'); path.setAttribute('d', 'M2 1.5v13L11.5 8zM12.5 1.5h2v13h-2z'); svg.append(path); button.append(svg);
      // The player itself also listens: without this a click would pause the video.
      for (const n of ['pointerdown', 'mousedown', 'mouseup', 'dblclick', 'touchstart', 'touchend']) button.addEventListener(n, e => e.stopPropagation(), { passive: true });
      button.addEventListener('click', e => { e.stopPropagation(); e.preventDefault(); if (s.poi) { v.currentTime = s.a; hide(); } else jump([s], v); v.play().catch(() => {}); });
      p.append(button); p.classList.toggle('umbra-small', p.offsetWidth < 480);
    }
    // The best moment: a few seconds, and then it does not come back when you move your mouse.
    if (s.poi && Date.now() - since > 6000) { s.done = true; hide(); return; }
    // After a few seconds only together with the controls of the player.
    button.classList.toggle('umbra-old', Date.now() - since > 4000);
  };
  const toast = (list, v) => {
    const p = player(); if (!p) return; clearTimeout(toastT); clean('.umbra-toast'); p.classList.toggle('umbra-small', p.offsetWidth < 480);
    const t = el('div', 'umbra-toast'), kinds = new Set(list.map(s => s.c)), b = el('button', '', cfg.nl ? 'Toch bekijken' : 'Watch anyway'); t.setAttribute('role', 'status'); b.type = 'button';
    b.onclick = e => { e.stopPropagation(); const from = Math.min(...list.map(s => s.a)), to = Math.max(...list.map(s => s.b)); for (const s of list) s.free = [from, to]; v.currentTime = from; t.remove(); };
    t.append(el('span', '', (kinds.size > 1 ? cfg.nl ? 'Meerdere stukken' : 'Several parts' : names[list[0].c]) + (cfg.nl ? ' overgeslagen' : ' skipped')), b); p.append(t); toastT = setTimeout(() => t.remove(), 5000);
  };
  const jump = (list, v) => { const from = v.currentTime, to = Math.min(Math.max(...list.map(s => s.b)), v.duration); for (const s of list) { s.done = true; s.last = Date.now(); } hide(); v.currentTime = to; if (to > from) tell({ what: 'sponsor', sec: to - from }); };
  // By itself: always, or only the first time. Who goes back wants to see it.
  const auto = s => !still() && !s.poi && !s.free && Date.now() - s.last > 1000 && (mode(s) === 'always' || mode(s) === 'once' && !s.done);

  const tick = () => {
    if (dead) return;
    if (id !== current()) load();
    const p = player(), v = p && $('video', p); if (!v || !segs.length || !cfg.sponsor) { if (button) hide(); return; }
    if (busy(p)) { hide(); return; }
    draw(v); const now = v.currentTime, good = segs.filter(s => fits(s, v));
    for (const s of good) if (s.free && (now < s.free[0] - 2 || now > s.free[1] + 1)) s.free = null;
    const here = good.filter(s => !s.poi && mode(s) !== 'bar' && now >= s.a && now < s.b - .6), first = v.paused ? null : here.find(auto);
    if (first) {
      // Parts that touch or overlap go in one jump.
      const list = [first]; let end = first.b; for (const s of good) if (s !== first && s.a <= end + .5 && s.b > now && auto(s)) { list.push(s); end = Math.max(end, s.b); }
      jump(list, v); toast(list, v); return;
    }
    const small = here.sort((x, y) => (x.b - x.a) - (y.b - y.a))[0], best = good.find(s => s.poi && mode(s) === 'show' && !s.done && now < s.a - 2), s = small ?? best;
    if (s && !location.pathname.startsWith('/shorts/') && !mini()) show(s, v); else hide();
    // Right on time, so you do not hear the first word.
    const next = v.paused ? null : good.find(s => s.a > now && auto(s)), left = next ? (next.a - now) / (v.playbackRate || 1) * 1000 : 1e9; if (left < 300) { clearTimeout(soon); soon = setTimeout(tick, left + 8); }
  };
  return {
    tick, load,
    /** A setting changed. */
    again(had) { if (had !== cfg.sponsor) { id = '?'; reset(); load(); } else if (known.length) pick(); },
    stop() { dead = true; clearTimeout(soon); clearTimeout(toastT); clean(); },
  };
}
