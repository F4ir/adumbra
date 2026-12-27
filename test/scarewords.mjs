// Fake virus screens: are the words recognised, and those of normal pages left alone? node test/scarewords.mjs
import { plain, scary, verdict } from '../ext/lib/scare.js';
let ok = 0, bad = 0; const t = (n, v, x = '') => { v ? ok++ : bad++; if (!v) console.log('FAIL ' + n + '  ' + JSON.stringify(x)); };
// The numbers are made up: 555-01xx belongs to nobody.
const CALL = [
  'Windows Defender Security Center. Access to this PC has been blocked for security reasons. Contact Windows Support: +1-888-555-0142 (Toll Free). Do not close this window or restart your computer.',
  'Microsoft Windows Firewall Alert! Your computer has been infected with a Trojan. Call Microsoft Support +1 (877) 555-0117 now. Please do not shut down your computer.',
  '** YOUR COMPUTER HAS BEEN BLOCKED ** Error: # 268d3x8938 Please call us immediately at: 1-855-555-0133 Do not ignore this critical alert. If you close this page, your computer access will be disabled. Microsoft',
  'Pornographic spyware detected on your computer. Windows Security. Call Technical support 1-800-555-0150. Don\'t restart your PC',
  'Windows-beveiliging. Uw computer is geblokkeerd. Bel Microsoft-ondersteuning: 085 555 01 42. Sluit dit venster niet.',
  'Je pc is geïnfecteerd met een virus! Neem contact op met Microsoft Support +31 85 555 0123. Computer niet afsluiten.',
  'Toegang tot deze pc is om veiligheidsredenen geblokkeerd. Windows Defender. Bel de helpdesk: +31 (0)20 555 01 99. Sluit deze pagina niet.',
  'Trojan gevonden op uw computer. Microsoft helpdesk, bel gratis 0800 555 0111',
  'Ihr Computer wurde gesperrt. Microsoft Support anrufen: +49 30 5550 1234. Schließen Sie dieses Fenster nicht.',
  'Votre ordinateur est bloqué. Appelez le support Microsoft : +33 1 55 50 12 34. Ne fermez pas cette page.',
  'Your Mac is infected with spyware. Apple Support: call +1 888 555 0144. Do not close this window',
];
for (const x of CALL) t('call: ' + x.slice(0, 60), scary(x) >= 2, scary(x));
// The same with invisible signs, letters of another alphabet and strange spaces.
for (const x of CALL.slice(0, 7)) for (const f of [s => s.split('').join('\u200b'), s => s.replace(/a/g, 'а').replace(/o/g, 'о').replace(/e/g, 'е'), s => s.replace(/ /g, '\u00a0\n '), s => s.toUpperCase()]) t('hidden: ' + x.slice(0, 40), scary(f(x)) >= 2, plain(f(x)).slice(0, 80));
for (const x of ['McAfee. Your PC is infected with 5 viruses! Renew now to protect your computer.', 'Your iPhone has been damaged by (13) viruses! Apple. Your iPhone is infected.', 'Norton: je computer is besmet met 5 virussen! Verleng nu.']) t('click: ' + x.slice(0, 50), scary(x) === 1, scary(x));
const CALM = [
  'Is your computer infected? Our helpdesk is happy to help. Call 085 555 01 23.', 'If your computer is infected with a virus, call Microsoft support at +1 800 555 0100.', 'Als je computer besmet is, bel dan de helpdesk op 085 555 01 23.', 'Wanneer uw pc is geblokkeerd, neem contact op met Microsoft: 020 555 01 23',
  'Computer repair in Utrecht. Microsoft partner. Call 030 555 01 23. We remove viruses, malware and spyware.', 'Klantenservice: bel 0900 555 01. Open van 9 tot 17 uur. Sluit dit venster niet tijdens het betalen.', 'Your account has been blocked. Call your bank at 020 555 01 23.',
  'Your computer is ready. Windows 11 is installed. Do not turn off your computer.', 'Windows Defender found 3 threats on your computer in 2019, says the forum.', 'Do not close this window, your payment is being processed. Questions? Call +31 20 555 01 23', 'Game over! Your ship has been blocked. Score 1 888 555 0142', '', 'Zombie virus detected! The infected are coming. Press F to fight.', 'This phone is locked to one network. Call 0800 555 0111 to unlock it.',
];
for (const x of CALM) t('calm: ' + x.slice(0, 60), scary(x) === 0, scary(x));
// Words and deeds together. An article has the words, a game has the deeds.
t('words alone: never', !verdict({ words: 3, size: 500 })); t('deeds alone: never', !verdict({ words: 0, strong: 4, weak: 4, size: 500 })); t('words and full screen', verdict({ words: 2, strong: 1, size: 500 })); t('long article with noise: no', !verdict({ words: 3, weak: 2, size: 9000 })); t('long article with one message box: no', !verdict({ words: 3, strong: 1, weak: 1, size: 9000 })); t('long page that takes screen and keyboard', verdict({ words: 3, strong: 2, size: 9000 })); t('short with noise', verdict({ words: 3, weak: 1, size: 900 })); t('click kind with one deed: no', !verdict({ words: 1, strong: 1, size: 500 })); t('click kind with two', verdict({ words: 1, strong: 1, weak: 1, size: 500 }));
// It runs on every page, so strange texts may not take long.
for (const [n, s] of [['a', 'a'.repeat(1e6)], ['your pc', 'your pc '.repeat(1e5)], ['your x', 'your computer x y z '.repeat(5e4)], ['call', 'call '.repeat(2e5)], ['numbers', 'call 0 0 0 0 0 0 '.repeat(5e4)], ['dashes', 'call -' + '- '.repeat(4e5)], ['virus', 'virus detected '.repeat(6e4)], ['infected', 'infected with '.repeat(6e4)], ['digits', '0'.repeat(1e6)], ['toegang', 'toegang tot deze pc is '.repeat(4e4)], ['ihr', 'ihr '.repeat(2e5)], ['sluit', 'sluit een twee drie vier '.repeat(4e4)]]) { const a = performance.now(); scary(s); const d = performance.now() - a; t('fast: ' + n, d < 60, Math.round(d)); }
console.log(ok + ' ok, ' + bad + ' FAIL'); process.exit(bad ? 1 : 0);
