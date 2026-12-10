/* Интеграция с Telegram Mini App: раскрытие на весь экран, тема, заголовок.
   В обычном браузере модуль ничего не делает. */
(function () {
  'use strict';

  var tg = window.Telegram && window.Telegram.WebApp;

  if (!tg || !tg.initDataUnsafe) return;

  try { tg.ready(); tg.expand(); } catch (e) {}

  try {
    if (tg.setHeaderColor) tg.setHeaderColor('#eef1ee');
    if (tg.setBackgroundColor) tg.setBackgroundColor('#eef1ee');
  } catch (e) {}

  document.body.classList.add('tg-mode');

  function applyTheme() {
    var p = tg.themeParams || {};
    var r = document.documentElement.style;
    if (p.bg_color) r.setProperty('--bg', p.bg_color);
    if (p.secondary_bg_color) r.setProperty('--card', p.secondary_bg_color);
    if (p.text_color) r.setProperty('--ink', p.text_color);
    if (p.hint_color) r.setProperty('--muted', p.hint_color);
    if (p.button_color) r.setProperty('--accent', p.button_color);
  }

  try { applyTheme(); } catch (e) {}
  try { tg.onEvent('themeChanged', applyTheme); } catch (e) {}
})();
