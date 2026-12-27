// "Log in to see more" over a page that already loaded: away with it. Only on the sites in lib/logins.js, and never when you clicked on log in yourself.
import { inList, isOn, withDefaults } from '../../lib/shared.js';
import { closer, isLogin, isWall, OWN } from '../../lib/logins.js';
import { read } from './tell.js';
(async () => {
  let cfg = withDefaults((await read(['cfg']))?.cfg), asked = 0, pressed = 0, link = '', linkAt = 0, from = '', free = false;
  const live = () => cfg.logins && isOn(cfg) && !inList(location.hostname, cfg.off) && !inList(location.hostname, cfg.soft);
  const tried = new WeakMap(), hidden = new Set(), st = document.createElement('style');
  // The page behind it may scroll again.
  st.textContent = 'html[data-umbra-free],html[data-umbra-free] body{overflow:auto!important;position:static!important;height:auto!important;touch-action:auto!important}html[data-umbra-free] body{overflow:visible!important}[data-umbra-loose]{position:static!important}';
  const seen = e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 120 && r.height > 40 && r.bottom > 0 && r.top < innerHeight && c.visibility !== 'hidden' && c.display !== 'none' && +c.opacity > .1; };
  // The dark layer around a window belongs to it, as long as there is nothing of the page itself in there.
  const whole = e => { let b = e; const n = (e.innerText ?? '').length; for (let p = e.parentElement; p && p !== document.body && !p.querySelector('main,[role=main],article,[role=article],nav,header') && (p.innerText ?? '').length <= n + 20; p = p.parentElement) b = p; return b; };
  function away(e) {
    const b = whole(e); if (b === document.body || b === document.documentElement) return; b.style.setProperty('display', 'none', 'important'); hidden.add(b);
    if (!st.isConnected) (document.head ?? document.documentElement).append(st);
    if (/hidden|clip/.test(getComputedStyle(document.body).overflowY + getComputedStyle(document.documentElement).overflowY) || getComputedStyle(document.body).position === 'fixed') { document.documentElement.setAttribute('data-umbra-free', ''); free = true; }
    // Some sites pin the whole page instead.
    for (let p = document.querySelector('main,[role=main]'); p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).position === 'fixed') p.setAttribute('data-umbra-loose', '');
  }
  const back = () => { for (const b of hidden) b.style.removeProperty('display'); hidden.clear(); document.documentElement.removeAttribute('data-umbra-free'); for (const x of document.querySelectorAll('[data-umbra-loose]')) x.removeAttribute('data-umbra-loose'); free = false; };
  function walls() {
    const out = [...document.querySelectorAll('[role=dialog],[aria-modal=true],dialog[open],[class*="modal__overlay"]')];
    // What hangs in the middle or at the bottom of the window, on top of everything.
    for (const [x, y] of [[.5, .5], [.5, .96], [.3, .96], [.35, .85]]) for (let e = document.elementFromPoint(innerWidth * x, innerHeight * y); e && e !== document.body; e = e.parentElement) if (/fixed|sticky/.test(getComputedStyle(e).position)) { out.push(e); break; }
    return out.filter(e => e.isConnected && seen(e) && !e.contains(document.activeElement?.value ? document.activeElement : null) && isWall(e));
  }
  function look() {
    if (location.href !== from) { from = location.href; asked = 0; } if (!live()) { if (hidden.size || free) back(); return; }
    if (OWN.test(location.pathname) || Date.now() - asked < 18e4 || Date.now() - pressed < 1500) return;
    for (const e of walls()) {
      // You clicked on something of the page and got this instead: then to that page itself.
      if (link && Date.now() - linkAt < 3000 && link !== location.href) { const to = link; link = ''; const key = 'umbra-wall-' + to; try { if (!sessionStorage.getItem(key)) { sessionStorage.setItem(key, '1'); location.assign(to); return; } } catch { } }
      const x = !tried.has(e) && closer(e); if (x) { tried.set(e, Date.now()); x.click(); setTimeout(soon, 900); } else if (Date.now() - (tried.get(e) ?? 0) > 800) away(e);
    }
  }
  addEventListener('click', e => {
    if (!e.isTrusted) return; const b = e.target.closest?.('a,button,[role=button],input[type=submit]'); if (!b) return;
    if (isLogin(b)) { asked = Date.now(); if (hidden.size) back(); return; }
    // A button such as Follow answers with a window to log in. Without it nothing would seem to happen.
    if (b.localName !== 'a') { pressed = Date.now(); asked = Date.now() - 18e4 + 8000; return; }
    if (e.button === 0 && !e.ctrlKey && !e.shiftKey && !e.metaKey && b.origin === location.origin && !OWN.test(b.pathname) && b.pathname !== location.pathname) { link = b.href; linkAt = Date.now(); }
  }, true);
  try { chrome.storage.onChanged.addListener((x, area) => { if (area === 'local' && x.cfg?.newValue) { cfg = withDefaults(x.cfg.newValue); soon(); } }); } catch { }
  let busy = false; const soon = () => { if (busy) return; busy = true; setTimeout(() => { busy = false; if (document.body) look(); }, 250); };
  new MutationObserver(soon).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style', 'aria-hidden', 'open'] }); addEventListener('scroll', soon, { passive: true }); soon();
})();
