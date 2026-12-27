// Is this one of those pages that says your computer has a virus and that you have to call "Microsoft"? They get a new address every day, so a list does not help. What they say and what they do stays the same.
// Words alone are never enough: an article about these pages says the same things. So a page also has to do something no article does, see content/scareask.js.
const SAME = { а: 'a', е: 'e', о: 'o', р: 'p', с: 'c', у: 'y', х: 'x', і: 'i', ѕ: 's', ο: 'o', α: 'a', ι: 'i', ν: 'v', А: 'A', В: 'B', Е: 'E', К: 'K', М: 'M', Н: 'H', О: 'O', Р: 'P', С: 'C', Т: 'T', У: 'Y', Х: 'X', І: 'I' }, MOST = 20000;
// Invisible signs and letters of another alphabet are put in between to hide the words.
export const plain = s => String(s ?? '').slice(0, MOST).normalize('NFKC').replace(/[\u00ad\u200b-\u200f\u2060-\u2064\ufeff]/g, '').replace(/[аеорсухіѕοαινАВЕКМНОРСТУХІ]/g, c => SAME[c]).replace(/[‘’`´]/g, "'").replace(/\s+/g, ' ');

const THING = '(?:pc|computer|laptop|windows|mac(?:book)?|iphone|ipad|phone|device|system|tablet|browser|apparaat|telefoon|toestel|systeem|rechner|gerät|handy|ordinateur|appareil|téléphone|système)';
// "If your computer is infected" is advice, not a scare.
const IF = "(?<!\\b(?:if|when|whether|unless|once|in case|think|thinks|als|wanneer|indien|zodra|of|denkt|denk|wenn|falls|ob|si|quand) )";
const SICK = [
  new RegExp(IF + "\\b(?:your|this|the) (?:[\\w'-]+ ){0,3}?" + THING + " (?:[\\w'-]+ ){0,2}?(?:is|has been|was|may be|might be|got) (?:[\\w'-]+ ){0,3}?(?:infected|blocked|locked|compromised|hacked|disabled|at risk|damaged)\\b", 'i'),
  new RegExp(IF + "\\b(?:je|jouw|uw|deze|dit|de|het) (?:[\\w'-]+ ){0,3}?" + THING + " (?:[\\w'-]+ ){0,3}?(?:geïnfecteerd|besmet|geblokkeerd|vergrendeld|gehackt|beschadigd|in gevaar)", 'i'),
  new RegExp(IF + "(?:ihr|dein|dieser|der|das|ihre|dieses) (?:[\\wäöüß'-]+ ){0,3}?" + THING + " (?:[\\wäöüß'-]+ ){0,4}?(?:infiziert|gesperrt|blockiert|gehackt|beschädigt)", 'i'),
  new RegExp(IF + "(?:votre|cet|cette|l') ?(?:[\\wàâçéèêëîïôûù'-]+ ){0,3}?" + THING + " (?:[\\wàâçéèêëîïôûù'-]+ ){0,4}?(?:infecté|bloqué|verrouillé|piraté|endommagé)", 'i'),
  new RegExp('\\baccess to (?:this|your) ' + THING + ' (?:has been|is|was) (?:blocked|denied|suspended)', 'i'), new RegExp('\\btoegang tot (?:deze|dit|je|uw) ' + THING + ' (?:is|werd) (?:[\\w-]+ ){0,3}?(?:geblokkeerd|geweigerd)', 'i'),
  /\b(?:virus(?:es)?|trojan|spyware|malware|threats?|adware|ransomware)\b.{0,30}\b(?:detected|found) (?:on|in) (?:your|this)\b/i, /\b(?:virus(?:sen)?|trojan|spyware|malware|bedreiging(?:en)?)\b.{0,40}\b(?:gevonden|gedetecteerd|ontdekt|aangetroffen) op (?:je|jouw|uw|deze|dit)\b/i, /\b(?:trojan|virus|spyware)[\w ]{0,20} (?:alert|warning)\b.{0,60}\berror\b/i,
];
const WHO = /\b(?:microsoft|windows[- ](?:defender|security|support|firewall|beveiliging|helpdesk|help ?desk|technical|technician)|apple (?:support|security|care)|applecare|mac ?os (?:security|support))\b/i;
// A number you have to call, close to the words that ask it.
const ASKS = "(?:call|dial|phone|telephone|contact|toll[- ]?free|help ?line|hot ?line|help ?desk|support|bel|bellen|telefoon(?:nummer)?|hulplijn|contacteer|neem contact op|anrufen|rufen sie|hotline|appelez|contactez|téléphone)", NUMBER = '(?:\\+|\\(|\\b(?:0|1[ .-]?[(]?8))[\\d ().+-]{7,20}\\d';
const CALLS = [new RegExp('\\b' + ASKS + "\\b[^\\d+]{0,90}(" + NUMBER + ')', 'gi'), new RegExp('(' + NUMBER + ")[^\\d]{0,40}\\b(?:toll[- ]?free|gratis|kostenlos|gratuit)", 'gi')];
const calls = s => CALLS.some(re => [...s.matchAll(re)].some(m => { const n = m[1].replace(/\D/g, '').length; return n > 8 && n < 16; }));
const STAY = /\b(?:do not|don't|never|please do not) (?:[\w'-]+ ){0,2}?(?:close|shut ?down|restart|turn off|ignore|leave|reboot|use)\b.{0,60}\b(?:window|page|computer|pc|alert|warning|message|device|mac|system|tab)\b|\b(?:sluit|negeer|herstart|verlaat) (?:[\w'-]+ ){0,4}?niet\b|\bniet (?:afsluiten|uitschakelen|opnieuw opstarten|negeren|sluiten)\b|\b(?:schließen|ignorieren|starten) sie (?:[\wäöüß'-]+ ){0,4}?nicht\b|\bne (?:fermez|redémarrez|éteignez|ignorez) pas\b/i;
// The other kind does not want a call but a click: "infected with 5 viruses, renew McAfee now".
const COUNT = /\b(?:infected|infested|damaged|geïnfecteerd|besmet|infiziert|infecté|found|detected|gevonden)\b[^.!?]{0,30}?\(?\b\d{1,3}\b\)? (?:[\w'-]+ ){0,2}?(?:virus(?:es|sen)?|viren|threats?|bedreigingen|trojans?|malware)\b/i;
const BRAND = /\b(?:mcafee|norton|avast|avg|avira|kaspersky|bitdefender|totalav|windows defender|microsoft|apple|google|android)\b/i;

/** How sure the words are: 0 nothing, 1 the click kind, 2 a call for help, 3 everything these pages say. */
export function scary(text) {
  const s = plain(text), sick = SICK.some(re => re.test(s)), count = COUNT.test(s); if (!sick && !count) return 0;
  const who = WHO.test(s), stay = STAY.test(s); if (calls(s) && (who || stay)) return who && stay ? 3 : 2;
  return sick && count && BRAND.test(s) ? 1 : 0;
}
export const LONG = 3500;
/** strong: takes your screen, your keyboard or your mouse, or shows message boxes. weak: noise, a hidden mouse, a filled history. size: how much text there is. A long one is an article, unless it really does everything. */
export const verdict = ({ words, strong = 0, weak = 0, size = 0 }) => !words ? false : size > LONG ? words > 1 && strong > 1 : strong ? words > 1 || strong + weak > 1 : weak > (words === 3 ? 0 : 1);
// The real ones, and places where people talk about this.
export const REAL = 'microsoft.com windows.com office.com live.com apple.com icloud.com google.com google.nl google.be youtube.com mcafee.com norton.com avast.com avg.com avira.com kaspersky.com bitdefender.com totalav.com malwarebytes.com eset.com wikipedia.org reddit.com x.com facebook.com github.com politie.nl fraudehelpdesk.nl veiliginternetten.nl consumentenbond.nl ftc.gov localhost 127.0.0.1'.split(' ');
