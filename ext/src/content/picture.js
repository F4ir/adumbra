// Google images: a button that opens the picture itself, next to the one that opens the site.
import { inList, isNl, isOn, withDefaults } from '../../lib/shared.js';
import { beside } from '../../lib/picture.js';
import { read } from './tell.js';
(async () => {
  let cfg = withDefaults((await read(['cfg']))?.cfg); const live = () => cfg.picture && isOn(cfg) && !inList(location.hostname, cfg.off) && !inList(location.hostname, cfg.soft);
  const look = () => { if (live()) beside(document, isNl(cfg) ? 'Afbeelding bekijken' : 'View image'); else for (const x of document.querySelectorAll('.umbra-picture')) x.remove(); };
  let busy = false; const soon = () => { if (busy) return; busy = true; setTimeout(() => { busy = false; look(); }, 150); };
  try { chrome.storage.onChanged.addListener((x, area) => { if (area === 'local' && x.cfg?.newValue) { cfg = withDefaults(x.cfg.newValue); soon(); } }); } catch { }
  new MutationObserver(soon).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['src', 'href', 'style'] }); soon();
})();
