/* Runs before the page draws, so the saved theme and language apply without a flash.
   Classic script on purpose (the CSP allows only same-origin scripts, no inline ones). */
(function () {
  try {
    var saved = localStorage.getItem('settings.v1');
    // First visit: start in Arabic when the device is in Arabic.
    var s = saved ? JSON.parse(saved) : { lang: (navigator.language || '').slice(0, 2) };
    var root = document.documentElement;
    if (s.theme === 'light' || s.theme === 'dark') root.setAttribute('data-theme', s.theme);
    // The guide is English only, so it takes the theme but not the language.
    var langOff = document.currentScript && document.currentScript.getAttribute('data-lang') === 'off';
    // "?lang=ar" in a link wins over the saved language (main.ts then saves it).
    var asked = /[?&]lang=(ar|en)(?:&|$)/.exec(location.search);
    var lang = asked ? asked[1] : s.lang;
    if (lang === 'ar' && !langOff) {
      root.lang = 'ar';
      root.dir = 'rtl';
    }
  } catch (e) {
    /* No storage: defaults apply. */
  }
})();
