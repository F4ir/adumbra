// YouTube: the lists remove ads from the video data. This is the safety net on top, plus sponsors, Shorts and channels.
import { css as moreCss, more } from './more.js';
import { css as partsCss, parts } from './parts.js';
import { tell } from './tell.js';
(async () => {
  // Adumbra puts itself back in pages that were open while it renewed itself. Never twice.
  if (self.umbraYt?.()) return; self.umbraYt = () => { try { return !!chrome.runtime?.id; } catch { return false; } };
  const cfg = await tell({ what: 'yt' });
  if (!cfg?.on) return;
  const $ = (s, r = document) => r.querySelector(s), nl = cfg.nl;
  // How this page was loaded. YouTube can drop the mark from the address later, so the address itself says nothing.
  const loadedOff = /[?&]umbra=off/.test(performance.getEntriesByType('navigation')[0]?.name ?? location.href);
  const videoId = () => new URLSearchParams(location.search).get('v') || /^\/(?:embed|shorts|live)\/([\w-]{11})/.exec(location.pathname)?.[1] || '';
  const top = self === self.top, watching = () => location.pathname === '/watch';

  // The newest rules go where the page script can read them at once, before YouTube starts. Without storage it uses the built-in ones.
  const keep = (r = {}) => { try { for (const k of Object.keys(localStorage)) if (/^u[0-9a-f]{16}$/.test(k) && k !== KEY) localStorage.removeItem(k); const old = JSON.parse(localStorage.getItem(KEY)) ?? {}; localStorage.setItem(KEY, JSON.stringify({ mark: old.mark, r: r.r, t: r.t ?? 0, calm: r.calm ?? 0 })); } catch { } };
  if (!loadedOff) keep(cfg.rules);

  // Channel of the video on screen: { id: "@name" or "/channel/UC..", name }
  const channel = () => {
    if (!watching()) return null;
    const flexy = $('ytd-watch-flexy'); if (flexy && flexy.getAttribute('video-id') && flexy.getAttribute('video-id') !== videoId()) return null;
    const a = $('ytd-watch-metadata ytd-video-owner-renderer ytd-channel-name a[href], #owner ytd-channel-name a[href], .slim-owner-icon-and-title[href]');
    const href = a?.getAttribute('href'); if (!href) return makers[videoId()] ?? null;
    return named(href, a.textContent.trim());
  };
  const named = (href, name) => { let id = href; try { id = decodeURIComponent(href); } catch { } return { id: id.toLowerCase().replace(/^\/(?=@)/, ''), name: name || href }; };
  // A video by two makers together has no link to a channel on the page. Then YouTube itself tells who posted it.
  const makers = {}, asking = {}, together = () => watching() && $('ytd-watch-metadata #owner #attributed-channel-name a:not([href])');
  const maker = id => asking[id] ??= (async () => {
    const r = await fetch('/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + id), { credentials: 'omit', signal: AbortSignal.timeout(8000) }).catch(() => null), x = r?.ok ? await r.json().catch(() => null) : null;
    let path = ''; try { path = new URL(x.author_url).pathname; } catch { } if (/^\/(@|channel\/)./.test(path)) makers[id] = named(path, String(x.author_name ?? '').trim()); else setTimeout(() => delete asking[id], 30000);
  })();
  chrome.runtime.onMessage.addListener((m, s, reply) => { if (m?.what === 'channel' && top) reply(channel()); });
  const go = off => { const key = 'umbra-' + videoId() + off, last = +sessionStorage.getItem(key) || 0; if (Date.now() - last < 20000) return; sessionStorage.setItem(key, Date.now()); const u = new URL(location.href); if (off) u.searchParams.set('umbra', 'off'); else u.searchParams.delete('umbra'); location.replace(u); };
  let checked = '';
  const checkChannel = () => {
    if (!top || !watching() || checked === videoId()) return;
    // Asked at once, because the menu wants its answer right away.
    if (!asking[videoId()] && together()) maker(videoId());
    if (!cfg.channels.length && !loadedOff) return;
    const ch = channel(); if (!ch) return;
    checked = videoId();
    const ok = cfg.channels.some(c => c.id === ch.id);
    if (ok !== loadedOff) go(ok);
  };

  // Styles
  const look = () => {
    const css = ['ytd-enforcement-message-view-model,yt-playability-error-supported-renderers:has(ytd-enforcement-message-view-model){display:none!important}'];
    if (cfg.shorts) css.push('ytd-reel-shelf-renderer,ytd-rich-shelf-renderer[is-shorts],ytd-rich-section-renderer:has(ytd-rich-shelf-renderer[is-shorts]),grid-shelf-view-model:has(a[href^="/shorts/"]),ytd-guide-entry-renderer:has(a[title="Shorts"]),ytd-mini-guide-entry-renderer:has(a[href^="/shorts"]),ytd-mini-guide-entry-renderer[aria-label="Shorts"],yt-tab-shape[tab-title="Shorts"],ytm-reel-shelf-renderer,ytm-pivot-bar-item-renderer:has(.pivot-shorts),ytd-video-renderer:has(a[href^="/shorts/"]),ytd-rich-item-renderer:has(a[href^="/shorts/"]),yt-lockup-view-model:has(a[href^="/shorts/"]){display:none!important}');
    if (cfg.comments) css.push('ytd-comments,#comments,ytd-engagement-panel-section-list-renderer[target-id="engagement-panel-comments-section"],ytm-comments-entry-point-header-renderer{display:none!important}');
    if (cfg.focus) css.push('#related,ytd-watch-next-secondary-results-renderer,.ytp-ce-element,.ytp-endscreen-content,.ytp-fullscreen-grid,.ytp-suggested-action,.html5-endscreen{display:none!important}');
    css.push(partsCss, moreCss);
    return css.join('\n'); };
  const st = document.createElement('style'); st.textContent = look();
  const put = () => (document.head ?? document.documentElement)?.append(st); if (document.documentElement) put(); else new MutationObserver((_, o) => { if (document.documentElement) { o.disconnect(); put(); } }).observe(document, { childList: true });

  // What the page script sees in the player. Trouble goes to the background, which looks for newer rules at once.
  let seen = {}, asked = '', pass = () => {};
  const report = async why => {
    if (asked.includes(videoId() + why)) return; asked += videoId() + why + ' ';
    const r = await tell({ what: 'trouble', why }); if (!r?.again) return;
    const x = await tell({ what: 'yt' }); if (x) keep(x.rules);
    const key = 'umbra-again', last = +sessionStorage.getItem(key) || 0;
    if (Date.now() - last > 60000) { sessionStorage.setItem(key, Date.now()); location.reload(); }
  };
  if (top) {
    document.addEventListener(KEY + 'p', e => { try { seen = JSON.parse(e.detail); } catch { return; } if (loadedOff) return; if (seen.stuck) report('stuck'); if (seen.plays && !asked) { asked = ' '; tell({ what: 'fine' }); } });
    pass = () => document.dispatchEvent(new CustomEvent(KEY + 'c', { detail: JSON.stringify(STORE ? {} : { quality: cfg.quality, next: cfg.noNext, awake: cfg.awake, voice: cfg.voice }) }));
    pass(); addEventListener('yt-navigate-finish', () => pass(), true);
  }

  // An ad that still gets through: jump to its end.
  let adSince = 0, wasMuted = null, rate = 1;
  const player = () => (watching() ? $('#movie_player') : location.pathname.startsWith('/shorts/') ? $('#shorts-player') : null) ?? $('.html5-video-player');
  const skipAd = () => {
    const p = player(), v = p && $('video', p); if (!v) return;
    if ((seen.ad && seen.id === videoId()) || p.classList.contains('ad-showing') || p.classList.contains('ad-interrupting')) {
      if (!adSince) { adSince = Date.now(); wasMuted = v.muted; rate = v.playbackRate; tell({ what: 'adskip' }); report('ad'); }
      v.muted = true;
      if (Number.isFinite(v.duration) && v.duration > 0 && v.duration < 1200 && v.currentTime < v.duration - 0.3) { try { v.playbackRate = 16; v.currentTime = v.duration - 0.05; } catch { } }
      $('.ytp-skip-ad-button, .ytp-ad-skip-button, .ytp-ad-skip-button-modern, .ytp-skip-ad button, button[class*="skip-ad"], button[class*="ad-skip"]', p)?.click();
    } else if (adSince) { adSince = 0; v.muted = !!wasMuted; v.playbackRate = rate; wasMuted = null; }
  };
  const wall = () => {
    const e = $('ytd-enforcement-message-view-model'); if (!e) return;
    const box = e.closest('tp-yt-paper-dialog, ytd-popup-container > *'); if (box) { box.remove(); $('tp-yt-iron-overlay-backdrop')?.remove(); const v = $('video'); if (v?.paused) v.play().catch(() => {}); }
  };

  const busy = p => !!adSince || p.classList.contains('ad-showing') || p.classList.contains('ad-interrupting'), extra = top ? more({ cfg, player, videoId, busy }) : null;
  const skip = parts({ cfg, player, videoId, busy, still: () => !!extra?.looping(), found: (n, off) => { if (top && !loadedOff) tell({ what: 'found', n, off }); } });

  const nav = () => {
    if (cfg.shorts && top && location.pathname.startsWith('/shorts/')) { location.replace('/watch?v=' + videoId()); return; }
    if (top && loadedOff && !watching()) { go(false); return; }
    if (!loadedOff) skip.load();
  };
  const tick = () => { if (!chrome.runtime?.id) { clearInterval(timer); skip.stop(); extra?.stop(); return; } if (!loadedOff) { if (cfg.skip) { skipAd(); wall(); } skip.tick(); } extra?.tick(); checkChannel(); };
  addEventListener('yt-navigate-finish', nav, true); nav();
  // You change a setting while YouTube is open: it counts at once, without loading the page again.
  chrome.storage.onChanged.addListener(async (c, area) => {
    if (area !== 'local' || !c.cfg) return; const x = await tell({ what: 'yt' }); if (!x) return; const { on, rules, ...rest } = x, had = cfg.sponsor, was = JSON.stringify([cfg.parts, cfg.length, cfg.nl]), names = [cfg.voice, cfg.titles].join(); Object.assign(cfg, rest);
    const css = look(); if (st.textContent !== css) { st.textContent = css; dispatchEvent(new Event('resize')); } pass(); checked = ''; extra?.again(names !== [cfg.voice, cfg.titles].join());
    if (!loadedOff && (had !== cfg.sponsor || was !== JSON.stringify([cfg.parts, cfg.length, cfg.nl]))) skip.again(had);
  });
  const timer = setInterval(tick, 250);
})();
