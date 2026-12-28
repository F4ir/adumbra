// Looks at what the page says as soon as it does something these fake virus pages do, see lib/scare.js. Then Adumbra takes you away from it.
import { LONG, plain, scary, verdict } from '../../lib/scare.js';
import { tell } from './tell.js';
(() => {
  const STRONG = ['box', 'full', 'keys', 'mouse'], did = new Set(); let gone = false, free = false, looks = 0, timer = 0;
  // Only what you can see. A very big page is never one of these.
  const text = () => { const b = document.body; if (!b || (b.textContent?.length ?? 0) > 4e5) return ''; return document.title + ' . ' + (b.innerText ?? ''); };
  // What is on the screen right now. An article has the words somewhere further down, a fake screen shows them to you.
  const inView = () => {
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), r = document.createRange(); let out = document.title + ' . ', n = 0, x;
    while ((x = walk.nextNode()) && n++ < 20000 && out.length < 20000) { if (!x.data.trim()) continue; r.selectNodeContents(x); const b = r.getBoundingClientRect(); if (b.width && b.height && b.bottom > 0 && b.right > 0 && b.top < innerHeight && b.left < innerWidth && x.parentElement?.checkVisibility?.({ visibilityProperty: true, opacityProperty: true }) !== false) out += x.data + ' '; }
    return out;
  };
  const noCursor = () => [document.documentElement, document.body].some(e => e && getComputedStyle(e).cursor === 'none');
  const leave = () => {
    if (gone) return; gone = true; clearTimeout(timer); if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    tell({ what: 'scare', w: innerWidth, h: innerHeight }).then(r => { if (r?.free) { free = true; gone = false; } else if (!r?.left && self !== top) document.documentElement.replaceChildren(); });
  };
  // now: something strong wants to happen at this moment, so the answer is needed at once.
  const bad = (words, size) => { const weak = [...did].filter(x => !STRONG.includes(x)).length + (words && noCursor() ? 1 : 0), strong = did.size - [...did].filter(x => !STRONG.includes(x)).length; return verdict({ words, strong, weak, size }); };
  const look = () => { if (gone || free) return gone; looks++; const s = plain(text()); if (!bad(scary(s), s.length) || s.length > LONG && scary(inView()) < 2) return false; leave(); return true; };
  // The words can come a moment later than the noise. A few looks, then it is quiet again.
  const later = () => { clearTimeout(timer); let i = 0; const next = () => { if (look() || free || i > 4 || looks > 40) return; timer = setTimeout(next, [300, 900, 2000, 4000, 8000][i++]); }; next(); };
  document.addEventListener(KEY + 's', e => {
    if (free) return; if (gone) { e.preventDefault(); return; } const [, what, more] = /^(\w+) ([^]*)$/.exec(String(e.detail)) ?? []; if (!what) return;
    // A film or a game that fills the screen has none of these words in it. Only what is in the thing that gets big counts.
    if (what === 'full') { const el = e.target instanceof Element ? e.target : document.documentElement; if (el !== document.documentElement && el !== document.body && !scary(document.title + ' . ' + (el.innerText ?? ''))) return; }
    // The message box itself can say it all.
    if (what === 'box' && scary(more) > 1) { leave(); e.preventDefault(); return; }
    const fresh = !did.has(what); did.add(what); if (STRONG.includes(what)) { if (looks < 200 && look()) e.preventDefault(); else if (fresh) later(); } else if (fresh) later();
  });
  // Sound that starts by itself without any script. The browser often stops that, but the page did try.
  for (const how of ['play', 'loadstart']) document.addEventListener(how, e => { const m = e.target; if (e.isTrusted && !did.has('sound') && m instanceof HTMLMediaElement && (how === 'play' || m.autoplay) && !m.muted && m.volume > 0 && !navigator.userActivation?.hasBeenActive) { did.add('sound'); later(); } }, true);
  // "Are you sure you want to leave?" Yes. This one is first in line, before anything of the page.
  addEventListener('beforeunload', e => { if (gone) e.stopImmediatePropagation(); }, true);
})();
