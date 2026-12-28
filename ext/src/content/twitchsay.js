// Twitch: says what is going on when there is no picture for a moment, passes on the newest rules, and notices when something is wrong.
import { inList, isNl, isOn, withDefaults } from '../../lib/shared.js';
import { cleanRules, MADE } from '../../lib/twitch.js';
import { read, tell } from './tell.js';
(async () => {
  const had = await read(['cfg', 'tw']); let cfg = withDefaults(had?.cfg), tw = had?.tw ?? {}, box = null, timer = 0; const live = () => cfg.twitch && isOn(cfg) && !inList(location.hostname, cfg.off) && !inList(location.hostname, cfg.soft);
  let path = '', was = -1;
  const hide = () => { clearInterval(timer); box?.remove(); box = null; };
  // Only while the picture really stands still, and never on top of a button of Twitch.
  const look = () => {
    const v = document.querySelector('video'), on = v?.closest('.video-player__container') ?? v?.parentElement; if (location.pathname !== path || !live()) return hide(); if (!on) return;
    const moves = v.currentTime !== was; was = v.currentTime; if (box.parentElement !== on) on.append(box); box.style.display = moves ? 'none' : 'block'; if (moves) return;
    const r = box.firstChild.getBoundingClientRect(); if ([.1, .5, .9].some(x => document.elementsFromPoint(r.x + r.width * x, r.y + r.height / 2).some(e => e.closest('button,a,[class*="gate"]')))) box.style.display = 'none';
  };
  const show = () => {
    if (!live()) return; hide(); path = location.pathname; was = -1;
    box = document.createElement('div'); box.className = 'umbra-tw'; box.setAttribute('style', 'display:none;position:absolute;left:0;right:0;bottom:22%;z-index:5;pointer-events:none;text-align:center;font:500 15px/1.4 system-ui,sans-serif;color:#fff'); const s = document.createElement('span'); s.setAttribute('style', 'display:inline-block;padding:9px 16px;border-radius:10px;background:rgba(15,13,22,.88)'); s.textContent = isNl(cfg) ? 'Adumbra haalt een reclame weg. De stream gaat zo verder.' : 'Adumbra is removing an ad. The stream goes on in a moment.'; box.append(s); timer = setInterval(look, 400);
  };
  // The newest rules, or nothing at all for a while when the rules no longer fit.
  const pass = () => { const rules = tw.n > MADE ? cleanRules(tw.r) : null; document.dispatchEvent(new CustomEvent('umbra-tw-set', { detail: JSON.stringify({ on: live() && !(tw.calm > Date.now()) && !rules?.off, rules }) })); };
  let waits = false, helped = false, seen = false, still = 0, good = 0, from = location.pathname, at = -1, told = '';
  const other = () => { if (location.pathname !== from) { from = location.pathname; still = good = 0; helped = waits = false; at = -1; } };
  const wrong = async why => { if (told === location.pathname) return; told = location.pathname; const x = await tell({ what: 'twitch', why }); if (x?.again && why === 'stuck' && !document.hidden) location.reload(); };
  document.addEventListener('umbra-tw', e => { other(); if (e.detail === 'wait') { waits = helped = true; show(); } else if (e.detail === 'go') { waits = false; hide(); } else if (e.detail === 'seen') seen = true; else if (e.detail === 'odd' && live()) wrong('ad'); });
  // Twitch asks something first, or wants a click to start: a button in the middle of the picture. Then it is waiting for you, and nothing is wrong.
  const asks = v => { const r = (v.closest('.video-player') ?? v).getBoundingClientRect(); return [...document.querySelectorAll('.video-player button, .video-player a')].some(b => { const q = b.getBoundingClientRect(), x = (q.x + q.width / 2 - r.x) / r.width, y = (q.y + q.height / 2 - r.y) / r.height; return q.width > 30 && x > .1 && x < .9 && y > .1 && y < .85 && b.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) !== false; }); };
  setInterval(() => {
    other(); const v = document.querySelector('video'); if (!v || !live() || document.hidden) return;
    const moves = v.currentTime !== at; at = v.currentTime; if (moves) { still = 0; if (++good === 20) { if (seen) tell({ what: 'twitch', why: 'ok' }); else if (/^\/\w+\/?$/.test(from)) wrong('ad'); } return; }
    // Standing still after Adumbra did something, while nothing is in the way and nobody paused it.
    good = 0; if (helped && (!v.paused || !v.currentTime) && !asks(v) && ++still === (waits ? 200 : 25)) wrong('stuck');
  }, 1000);
  pass();
  try { chrome.storage.onChanged.addListener((x, area) => { if (area !== 'local' || !(x.cfg?.newValue || x.tw)) return; if (x.cfg?.newValue) cfg = withDefaults(x.cfg.newValue); if (x.tw) tw = x.tw.newValue ?? {}; pass(); if (!live()) hide(); }); } catch { }
})();
