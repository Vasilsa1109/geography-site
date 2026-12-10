/* Челлендж-ссылки: одинаковый набор из 10 вопросов по ссылке (#challenge=...). Без бэкенда. */
(function () {
  'use strict';

  function encode(state) {
    return btoa(unescape(encodeURIComponent(JSON.stringify(state))));
  }
  function decode(s) {
    try { return JSON.parse(decodeURIComponent(escape(atob(s)))); }
    catch (e) { return null; }
  }

  function buildState() {
    var ids = [];
    Quiz.pickN(window.DB_BLITZ, 6).forEach(function (q) { ids.push(q.id); });
    Quiz.pickN(window.DB_MAP, 4).forEach(function (q) { ids.push(q.id); });
    return { ids: ids, v: 1 };
  }

  function questionsOf(state) {
    var set = [];
    (state.ids || []).forEach(function (id) {
      var b = window.DB_BLITZ.filter(function (x) { return x.id === id; })[0];
      if (b) { set.push({ kind: 'blitz', q: b }); return; }
      var m = window.DB_MAP.filter(function (x) { return x.id === id; })[0];
      if (m) set.push({ kind: 'map', q: m });
    });
    return set;
  }

  function linkFor(state) {
    return location.origin !== 'null' && location.origin !== ''
      ? location.origin + location.pathname + '#challenge=' + encode(state)
      : location.href.split('#')[0] + '#challenge=' + encode(state);
  }

  function copy(text, container, okMsg) {
    var done = function () {
      container.appendChild(Quiz.h('div', 'q-hint', okMsg));
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(); });
    } else fallback();
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); done(); } catch (e) {}
      document.body.removeChild(ta);
    }
  }

  /* Кнопка в симуляторе: сгенерировать ссылку и скопировать. */
  function createLink(container) {
    var state = buildState();
    var url = linkFor(state);
    var c = Quiz.h('div', 'q-card');
    c.appendChild(Quiz.h('h2', '', '🔗 Челлендж готов'));
    c.appendChild(Quiz.h('p', 'muted',
      'Набор: 6 вопросов блица + 4 объекта на карте. Отправьте ссылку другу — ' +
      'у вас обоих будет один и тот же вариант. Ссылка скопирована в буфер обмена.'));
    var urlBox = Quiz.h('div', 'url-box');
    urlBox.textContent = url;
    c.appendChild(urlBox);
    container.appendChild(c);
    copy(url, c, '✅ Скопировано. Удачи в дуэли!');
    location.hash = '#challenge=' + encode(state);
  }

  /* Прохождение челленджа по ссылке. */
  function run(container, state) {
    var qs = questionsOf(state);
    if (!qs.length) {
      container.appendChild(Quiz.h('div', 'q-card', 'Ссылка повреждена: вопросы не найдены. '));
      return;
    }
    var idx = 0, score = 0;
    var started = Date.now();

    var head = Quiz.h('div', 'sim-head');
    var timerEl = Quiz.h('span', 'q-timer sim-timer');
    head.appendChild(Quiz.h('span', 'q-tag', '🔗 Челлендж · вопрос ' + (idx + 1) + ' из ' + qs.length));
    head.appendChild(timerEl);
    container.appendChild(head);
    var clock = setInterval(function () { timerEl.textContent = Quiz.fmtClock(Math.floor((Date.now() - started) / 1000)); }, 1000);
    if (window.Quiz) Quiz._timers.push({ stop: function () { clearInterval(clock); } });

    var holder = Quiz.h('div');
    container.appendChild(holder);

    (function step() {
      if (window.MapView) MapView.cleanupMaps();
      if (window.TectonicView) TectonicView.cleanup();
      if (idx >= qs.length) {
        clearInterval(clock);
        var secs = Math.floor((Date.now() - started) / 1000);
        Quiz.clear(container);
        var c = Quiz.h('div', 'q-card');
        c.appendChild(Quiz.h('h2', '', 'Челлендж пройден!'));
        c.appendChild(Quiz.h('p', 'score-big', score + ' / ' + qs.length));
        c.appendChild(Quiz.h('p', '', 'Время: ' + Quiz.fmtClock(secs).replace('⏱ ', '')));
        c.appendChild(Quiz.h('p', 'muted', 'Сравните результат с другом: у вас был один и тот же вариант.'));
        Quiz.nextBtn(c, '🔗 Скопировать ссылку ещё раз', function () { copy(linkFor(state), c, '✅ Скопировано.'); });
        Quiz.nextBtn(c, 'К симулятору', function () { location.hash = ''; App.show('sim'); }).classList.add('secondary');
        container.appendChild(c);
        return;
      }
      head.querySelector('.q-tag').textContent = '🔗 Челлендж · вопрос ' + (idx + 1) + ' из ' + qs.length;
      var item = qs[idx];
      var done = function (ok) {
        if (ok) score++;
        idx++;
        step();
      };
      if (item.kind === 'blitz') BlitzView.renderQuestion(holder, item.q, done, { review: true, noTimer: true });
      else MapView.renderQuestion(holder, item.q, done, { review: true });
    })();
  }

  function render(container) {
    var m = location.hash.match(/challenge=([A-Za-z0-9+/=%]+)/);
    if (m) {
      var state = decode(m[1]);
      if (state && state.ids) return run(container, state);
    }
    container.appendChild(Quiz.h('div', 'q-card muted',
      'Челлендж не найден. Создайте ссылку в разделе «⏳ Пробный тур».'));
  }

  window.Challenge = { createLink: createLink, render: render };
  App.registerView('challenge', { render: render });

  /* Если страница открыта по челлендж-ссылке — сразу запускаем его. */
  document.addEventListener('DOMContentLoaded', function () {
    if (location.hash.indexOf('#challenge=') === 0) App.show('challenge');
  });
})();
