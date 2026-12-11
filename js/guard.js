/* Защитный слой: защита от кликджекинга (встраивания сайта в чужой iframe).
   В Telegram Mini App iframe — штатная среда, там ничего не делаем. */
(function () {
  'use strict';

  var inTelegram = !!(window.Telegram && window.Telegram.WebApp);
  if (inTelegram) return;

  try {
    if (window.top !== window.self) {
      window.top.location = window.self.location;
    }
  } catch (e) {
    try {
      var body = document.body || document.documentElement;
      body.innerHTML = '<p style="font:16px sans-serif; padding:24px; text-align:center">' +
        'Этот сайт запрещено встраивать в чужие страницы. ' +
        'Откройте его в отдельной вкладке.</p>';
    } catch (e2) { /* нет доступа к DOM */ }
  }
})();
