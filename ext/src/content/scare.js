// A page that says you have a virus fills your screen, holds your keyboard and shows one message box after the other, so you think nothing works any more and call the number.
// This half sits in front of those things and asks the other half, scareask.js, whether it may happen. It answers at once. A normal page notices nothing.
(() => {
  const { apply } = Reflect, P = Promise, reject = P.reject, E = CustomEvent, doc = document, fire = EventTarget.prototype.dispatchEvent, Err = DOMException, get = (o, k) => o && Object.getOwnPropertyDescriptor(o, k)?.get;
  const active = get(self.UserActivation?.prototype, 'hasBeenActive'), ua = navigator.userActivation, muted = get(HTMLMediaElement.prototype, 'muted'), volume = get(HTMLMediaElement.prototype, 'volume'), root = get(Document.prototype, 'documentElement');
  const ask = (what, on, text) => apply(fire, on, [new E(KEY + 's', { cancelable: true, bubbles: true, composed: true, detail: what + ' ' + text })]), hit = () => { try { return !!apply(active, ua, []); } catch { return true; } };
  const wrap = (o, k, f) => { try { if (typeof o?.[k] === 'function') o[k] = new Proxy(o[k], { __proto__: null, apply: f }); } catch { } };
  // After a few times an error instead of silence: a page that shows a message box for ever would otherwise go round without end.
  let shut = 0;
  for (const k of ['alert', 'confirm', 'prompt']) wrap(self, k, (f, me, a) => { if (!a.length) return apply(f, me, a); const text = a[0] + ''; if (!ask('box', doc, text)) { if (++shut > 20) throw new Err('Blocked', 'AbortError'); return k === 'alert' ? undefined : k === 'confirm' ? false : null; } return apply(f, me, k === 'prompt' && a.length > 1 ? [text, a[1]] : [text]); });
  const no = () => apply(reject, P, [new Err('Permissions check failed', 'TypeError')]);
  for (const k of ['requestFullscreen', 'webkitRequestFullscreen', 'webkitRequestFullScreen', 'mozRequestFullScreen']) wrap(Element.prototype, k, (f, me, a) => { let on = me; try { if (!ask('full', on, '')) return no(); } catch { } return apply(f, me, a); });
  wrap(self.Keyboard?.prototype, 'lock', (f, me, a) => ask('keys', doc, '') ? apply(f, me, a) : no());
  wrap(Element.prototype, 'requestPointerLock', (f, me, a) => ask('mouse', doc, '') ? apply(f, me, a) : no());
  // These say it once and never stop anything.
  const once = { __proto__: null }, note = what => { if (!once[what]) { once[what] = 1; ask(what, doc, ''); } };
  wrap(HTMLMediaElement.prototype, 'play', (f, me, a) => { try { if (!once.sound && !hit() && !apply(muted, me, []) && apply(volume, me, []) > 0) note('sound'); } catch { } return apply(f, me, a); });
  wrap(self.SpeechSynthesis?.prototype, 'speak', (f, me, a) => { if (!hit()) note('voice'); return apply(f, me, a); });
  let n = 0; wrap(self.History?.prototype, 'pushState', (f, me, a) => { if (n < 10 && !hit() && ++n === 10) note('back'); return apply(f, me, a); });
})();
