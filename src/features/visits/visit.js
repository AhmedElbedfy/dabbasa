/* Counts one visit when a page of the online copy opens. No images, file names or settings:
   the message is the few fields below. vite.config.ts adds this file, its address in the CSP
   and the note on the page only when the online copy is published. Downloads never hold it. */
(function () {
  try {
    // A saved or re-hosted copy of the online files counts nothing.
    if ((location.origin + location.pathname).indexOf(__SITE_URL__) !== 0) return;
    if (window.self !== window.top) return;
    var ignore = null;
    try { ignore = localStorage.getItem('athar-ignore'); } catch (e) { /* No storage: count. */ }
    if (ignore === '1') return;
    var from = '';
    try { from = new URL(document.referrer).origin; } catch (e) { /* Opened directly. */ }
    fetch(__VISITS_URL__ + '/count', {
      method: 'POST',
      body: JSON.stringify({ a: __VISITS_ACCOUNT__, p: location.pathname, r: from, w: screen.width, wd: navigator.webdriver ? 1 : 0 }),
      credentials: 'omit',
      keepalive: true,
    }).catch(function () { /* Offline: nothing is sent or kept. */ });
  } catch (e) {
    /* The app never depends on this. */
  }
})();
