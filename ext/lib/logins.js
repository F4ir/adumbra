// Sites that put "log in to see more" over a page that already loaded.
const TLD = 'com nl be de at ch fr es it pt se no dk fi ie ca com.au com.mx co.uk co.nz jp'.split(' ');
export const LOGINS = ['instagram.com', 'threads.com', 'threads.net', 'facebook.com', 'x.com', 'twitter.com', 'linkedin.com', 'quora.com', 'reddit.com', 'tiktok.com', ...TLD.map(x => 'pinterest.' + x)].map(h => `*://*.${h}/*`);
// The page you go to when you really want to log in.
export const OWN = /^\/(login|signup|register|accounts?|checkpoint|recover|oauth|authwall|uas|i\/flow|i\/oauth|password|reset|two_?factor|challenge|consent|privacy)([/._?-]|$)/i;
const words = s => new RegExp(`^(?:${s})$`, 'i');
const LOGIN = words('log ?in|sign ?in|sign up|sign up free|join now|join for free|register|create (?:new |an )?account|(?:continue|sign in|sign up|log in) with .{2,30}|continue to x|inloggen|aanmelden|log in of registreer|registreren|registreer|nu lid worden|word lid|lid worden|(?:nieuw )?account (?:maken|aanmaken)|(?:doorgaan|verdergaan|aanmelden|inloggen|registreren) met .{2,30}|anmelden|einloggen|registrieren|neues konto erstellen|konto erstellen|weiter mit .{2,30}|se connecter|s[\'’]inscrire|s[\'’]identifier|créer un compte|créer nouveau compte|continuer avec .{2,30}|iniciar sesión|registrarte|crear cuenta|continuar con .{2,30}');
const CLOSE = words('close|dismiss|not now|maybe later|sluiten|sluit|niet nu|later|schließen|jetzt nicht|fermer|pas maintenant|cerrar|ahora no|×|✕|✖|x');
// A question about cookies, a puzzle to show you are human, or a check of your account: never touched.
const KEEP = words('.*cookies?.*|accept(?: all)?|reject(?: all)?|i accept|accepteren|alles accepteren|weigeren|alles weigeren|akkoord|alle akzeptieren|alle ablehnen|tout (?:accepter|refuser)');
const name = b => (b.getAttribute('aria-label') || b.value || b.textContent || '').replace(/\s+/g, ' ').trim(), buttons = e => [...e.querySelectorAll('a,button,[role=button],input[type=submit],input[type=button]')];
export const isLogin = b => LOGIN.test((b.textContent ?? '').replace(/\s+/g, ' ').trim()) || LOGIN.test(name(b));
/** Does this block ask you to log in, and is there nothing else in it? */
export function isWall(e) {
  if (e.querySelector('main,[role=main],article,[role=article],video') || e.matches('main,[role=main],article')) return false;
  if ((e.innerText ?? '').length > 1500 || e.querySelector('input[autocomplete="one-time-code"],input[autocomplete="new-password"]') || [...e.querySelectorAll('iframe[src*="captcha" i],[class*="captcha" i],[id*="captcha" i]')].some(x => x.offsetHeight > 20) || /captcha/i.test(e.id + e.className)) return false;
  const all = buttons(e); return all.some(isLogin) && !all.some(b => KEEP.test(name(b)));
}
/** Its own button to close it, if it has one. */
export const closer = e => { const b = buttons(e).find(b => CLOSE.test(name(b)) || CLOSE.test(b.textContent.trim())); if (b) return b; const s = [...e.querySelectorAll('[aria-label]')].find(x => CLOSE.test(x.getAttribute('aria-label'))); return s?.closest('button,[role=button],a') ?? s ?? null; };
