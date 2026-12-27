// The big picture in Google images. Its link and the button "Visit" go to the same page, so that button is easy to find in every language.
const real = u => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) && !/(^|\.)(gstatic\.com|googleusercontent\.com|google\.[a-z.]{2,6})$/.test(x.hostname); } catch { return false; } };
export function beside(doc, text) {
  const pages = new Map();
  for (const i of doc.querySelectorAll('a[href] img')) { const src = i.currentSrc || i.src, a = i.closest('a'); if (real(src) && real(a.href) && i.getBoundingClientRect().width > 150 && getComputedStyle(i).visibility !== 'hidden') pages.set(a.href, src); }
  // Another picture was opened, or this one is not there yet.
  for (const x of doc.querySelectorAll('.umbra-picture')) if (pages.get(x.previousElementSibling?.href) !== x.href) x.remove();
  for (const a of doc.querySelectorAll('a[target=_blank][href]')) {
    const src = pages.get(a.href); if (!src || a.querySelector('img,h3') || !a.querySelector('span') || !a.textContent.trim() || a.textContent.trim().length > 25 || a.nextElementSibling?.classList.contains('umbra-picture')) continue;
    // A copy of that button, so it always looks like the rest of the page. Nothing of Google stays on it.
    const b = a.cloneNode(true); for (const e of [b, ...b.querySelectorAll('*')]) for (const { name } of [...e.attributes]) if (!['class', 'style'].includes(name)) e.removeAttribute(name);
    for (const s of b.querySelectorAll('svg')) s.remove(); [...b.querySelectorAll('span')].find(s => !s.children.length && s.textContent.trim()).textContent = text;
    b.classList.add('umbra-picture'); b.style.marginInlineStart = '8px'; b.href = src; b.target = '_blank'; b.rel = 'noopener noreferrer'; a.after(b);
  }
}
