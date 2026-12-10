/* Симулятор олимпиадного тура: 20 вопросов, 25 минут, без возврата. */
(function () {
  'use strict';

  var SIM_TIME = 25 * 60;

  function buildSet() {
    var set = [];
    Quiz.pickN(window.DB_BLITZ, 8).forEach(function (q) { set.push({ kind: 'blitz', q: q }); });
    Quiz.pickN(window.DB_MAP, 7).forEach(function (q) { set.push({ kind: 'map', q: q }); });
    Quiz.pickN(window.DB_TECTONIC, 3).forEach(function (q) { set.push({ kind: 'tectonic', q: q }); });
    Quiz.pickN(window.DB_DETECTIVE, 2).forEach(function (q) { set.push({ kind: 'detective', q: q }); });
    return Quiz.shuffle(set);
  }

  function render(container) {
    Quiz.clear(container);
    if (window.MapView) window.MapView.cleanupMaps();
    var last = App.state.lastSim;
    var intro = Quiz.h('div', 'q-card intro');
    intro.appendChild(Quiz.h('h1', '', '⏳ Пробный тур'));
    intro.appendChild(Quiz.h('p', 'muted',
      'Симулятор олимпиадного тура: 20 вопросов всех модулей, общий таймер 25 минут, ' +
      'возврат к предыдущему вопросу запрещён. В конце — разбор в процентах по каждому разделу.'));
    if (last) {
      intro.appendChild(Quiz.h('p', '', 'Прошлый результат: <b>' + last.score + ' / ' + last.total + '</b> (' +
        Math.round(100 * last.score / last.total) + '%)'));
    }
    Quiz.nextBtn(intro, '▶ Начать пробный тур', function () { start(container); });
    Quiz.nextBtn(intro, '🔗 Создать челлендж-ссылку для друга', function () {
      if (window.Challenge) Challenge.createLink(container);
    }).classList.add('secondary');
    container.appendChild(intro);
  }

  function start(container) {
    var set = buildSet();
    var idx = 0, score = 0, results = [];
    var total = set.length;

    var head = Quiz.h('div', 'sim-head');
    var timerEl = Quiz.h('span', 'q-timer sim-timer');
    head.appendChild(Quiz.h('span', 'q-tag', 'Пробный тур · вопрос ' + (idx + 1) + ' из ' + total));
    head.appendChild(timerEl);
    container.appendChild(head);

    var holder = Quiz.h('div');
    container.appendChild(holder);

    var stopped = false;
    var t = Quiz.timer(SIM_TIME, timerEl, function () { if (!stopped) finish(true); }, Quiz.fmtClock);

    function finish(timeout) {
      stopped = true; t.stop();
      App.state.lastSim = { score: score, total: total, when: Date.now() };
      App.save();
      Quiz.clear(container);
      if (window.MapView) MapView.cleanupMaps();
      if (window.TectonicView) TectonicView.cleanup();
      var c = Quiz.h('div', 'q-card');
      c.appendChild(Quiz.h('h2', '', timeout ? '⏱ Время вышло!' : 'Тур завершён'));
      c.appendChild(Quiz.h('p', 'score-big', score + ' / ' + total +
        ' (' + Math.round(100 * score / total) + '%)'));
      var byKind = {};
      results.forEach(function (r) {
        if (!byKind[r.kind]) byKind[r.kind] = { ok: 0, total: 0 };
        byKind[r.kind].total++;
        if (r.ok) byKind[r.kind].ok++;
      });
      var names = { blitz: 'Мультимедийный блиц', map: 'Слепая карта (номенклатура)',
                    tectonic: 'Тектоника', detective: 'Детектив' };
      var rows = Quiz.h('div', 'sim-breakdown');
      Object.keys(byKind).forEach(function (k) {
        var b = byKind[k];
        var pct = Math.round(100 * b.ok / b.total);
        var row = Quiz.h('div', 'break-row');
        row.innerHTML = '<span>' + (names[k] || k) + '</span><span class="muted">' + b.ok + '/' + b.total + '</span>' +
          '<div class="bar"><div class="bar-fill" style="width:' + pct + '%"></div></div>';
        rows.appendChild(row);
      });
      c.appendChild(rows);
      var wrong = results.filter(function (r) { return !r.ok; }).length;
      c.appendChild(Quiz.h('p', 'muted', wrong ? 'Ошибки добавлены в колоду «Работа над ошибками».' : 'Ни одной ошибки — блестяще!'));
      Quiz.nextBtn(c, 'В меню', function () { render(container); });
      container.appendChild(c);
    }

    (function step() {
      if (stopped) return;
      if (idx >= total) return finish(false);
      if (window.MapView) MapView.cleanupMaps();
      if (window.TectonicView) TectonicView.cleanup();
      head.querySelector('.q-tag').textContent = 'Пробный тур · вопрос ' + (idx + 1) + ' из ' + total;
      var item = set[idx];
      var done = function (ok) {
        results.push({ kind: item.kind, ok: ok });
        if (ok) score++;
        idx++;
        step();
      };
      if (item.kind === 'blitz') BlitzView.renderQuestion(holder, item.q, done, { noTimer: true });
      else if (item.kind === 'map') MapView.renderQuestion(holder, item.q, done);
      else if (item.kind === 'tectonic') TectonicView.renderPaint(holder, done, { includePlatforms: true });
      else DetectiveView.renderCase(holder, item.q, done);
    })();
  }

  App.registerView('sim', { render: render });
})();
