/* Blissverktyget as an installable app (PWA). Loaded by every part:
   registers the service worker (sw.js, beside the pages) and, on a page that
   has an #installApp button, shows it while the browser offers installing.
   An #updateApp button (Start) fetches the newest version at once.
   Never runs from file:// (service workers need http(s)) nor inside a frame
   such as a claude.ai artifact. */
'use strict';
(() => {
  let inFrame = true;
  try { inFrame = window.self !== window.top; } catch (_) {}
  if (inFrame || !('serviceWorker' in navigator) || location.protocol === 'file:') return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  });
  /* Uppdatera (Håkan, 2026-12-27): ask the server for a new version, wait until the whole of it is
     kept, and open the page again. What it found is told after that, in #updateMsg. The page is
     always opened again: it may have stood open since before a version that came by itself. */
  const T = (sv, en) => (window.wbLang && window.wbLang() === 'en' ? en : sv);
  const versions = async () => (await caches.keys()).map(k => (/^blissverktyget2-(.+)$/.exec(k) || [])[1]).filter(Boolean);
  const atOpen = versions().catch(() => []);              // read before the worker is asked for below
  const within = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);
  async function update() {
    const had = await atOpen;
    const reg = await navigator.serviceWorker.getRegistration() || await navigator.serviceWorker.register('sw.js');
    await within(reg.update(), 20000);
    const w = reg.installing || reg.waiting;
    if (w) await within(new Promise((yes, no) => {
      const look = () => { if (w.state === 'activated') yes(); else if (w.state === 'redundant') no(new Error('install')); };
      w.addEventListener('statechange', look); look();
    }), 90000);
    const v = (await versions()).pop() || '';
    return { v, fresh: had.length > 0 && !had.includes(v) };
  }
  const ub = document.getElementById('updateApp'), um = document.getElementById('updateMsg');
  if (ub && um) {
    let timer = 0;
    const tell = (t, ms) => { clearTimeout(timer); um.textContent = t; if (ms) timer = setTimeout(() => { um.textContent = ''; }, ms); };
    ub.hidden = false;
    ub.onclick = async () => {
      ub.disabled = true;
      tell(T('Söker efter en ny version…', 'Looking for a new version…'));
      try {
        const r = await update();
        try { sessionStorage.setItem('wb-uppdaterad', JSON.stringify(r)); } catch (_) {}
        location.reload();
      } catch (_) {
        ub.disabled = false;
        tell(T('Det gick inte att uppdatera. Kontrollera att du har Internet och försök igen.', 'The update did not work. Check that you have Internet and try again.'), 10000);
      }
    };
    let r = null;
    try { r = JSON.parse(sessionStorage.getItem('wb-uppdaterad')); sessionStorage.removeItem('wb-uppdaterad'); } catch (_) {}
    if (r) tell((r.fresh ? T('Uppdaterat till den senaste versionen', 'Updated to the newest version') : T('Du har den senaste versionen', 'You have the newest version')) + (r.v ? ` (${r.v})` : '') + ' ✓', 8000);
  }
  let offer = null;
  window.addEventListener('beforeinstallprompt', (ev) => {
    ev.preventDefault();
    offer = ev;
    const b = document.getElementById('installApp');
    if (!b) return;
    b.hidden = false;
    b.onclick = async () => {
      if (!offer) return;
      offer.prompt();
      await offer.userChoice.catch(() => {});
      offer = null; b.hidden = true;
    };
  });
  window.addEventListener('appinstalled', () => {
    const b = document.getElementById('installApp');
    if (b) b.hidden = true;
  });
})();
