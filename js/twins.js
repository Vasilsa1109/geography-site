/* Модуль «Объекты-близнецы»: тренировка самых частых путаниц. */
(function () {
  'use strict';

  var DB = function () { return window.DB_TWINS; };

  function renderQuestion(container, pair, q, onDone, opts) {
    opts = opts || {};
    Quiz.clear(container);
    var wrap = Quiz.h('div', 'q-card');
    wrap.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Близнецы: ' + pair.a + ' ↔ ' + pair.b + '</span>'));
    wrap.appendChild(Quiz.h('div', 'q-ask', q.text));

    var row = Quiz.h('div', 'q-options twins-row');
    wrap.appendChild(row);

    function answer(side, btn) {
      row.querySelectorAll('button').forEach(function (x) { x.disabled = true; });
      var correct = side === q.correct;
      btn.classList.add(correct ? 'chosen-right' : 'chosen-wrong');
      if (!opts.review) {
        Quiz[correct ? 'ok' : 'fail']();
        App.registerAnswer('twins', pair.id + ':' + pair.questions.indexOf(q), correct,
          'Сравнения', pair.a + ' / ' + pair.b, correct ? Quiz.bonus(8) : 0);
      }
      Quiz.feedback(wrap, correct, (correct ? pair.a : pair.b) + ' — если правильный ответ был «' +
        (q.correct === 'a' ? pair.a : pair.b) + '»', '<p>' + q.why + '</p>');
      Quiz.nextBtn(wrap, opts.review ? 'Дальше →' : 'Дальше →', function () { onDone(correct); });
    }

    [['a', pair.a], ['b', pair.b]].forEach(function (p) {
      var b = Quiz.h('button', 'opt-btn twin-btn', p[1]);
      b.onclick = function () { answer(p[0], b); };
      row.appendChild(b);
    });
    container.appendChild(wrap);
  }

  function startPair(container, id) {
    var pair = DB().filter(function (p) { return p.id === id; })[0] || Quiz.pick(DB());
    App.show('twins');
    var view = document.getElementById('view');
    var idx = 0, correct = 0;

    (function step() {
      if (idx >= pair.questions.length) {
        Quiz.clear(view);
        var c = Quiz.h('div', 'q-card');
        c.appendChild(Quiz.h('h2', '', 'Пара пройдена: ' + pair.a + ' ↔ ' + pair.b));
        c.appendChild(Quiz.h('p', 'score-big', correct + ' / ' + pair.questions.length));
        var table = Quiz.h('div', 'diff-table');
        table.innerHTML = '<div class="diff-title">Таблица отличий</div>' +
          pair.diff.map(function (d) { return '<div class="diff-row">' + d + '</div>'; }).join('');
        c.appendChild(table);
        Quiz.nextBtn(c, 'Другая пара', function () { render(view); });
        Quiz.nextBtn(c, 'Повторить эту пару', function () { startPair(container, pair.id); }).classList.add('secondary');
        view.appendChild(c);
        return;
      }
      renderQuestion(view, pair, pair.questions[idx], function (ok) {
        if (ok) correct++;
        idx++;
        step();
      });
    })();
  }

  function render(container) {
    Quiz.clear(container);
    var intro = Quiz.h('div', 'q-card intro');
    intro.appendChild(Quiz.h('h1', '', '↔ Объекты-близнецы'));
    intro.appendChild(Quiz.h('p', 'muted',
      'Объекты, которые вечно путают на олимпиадах: Атакама и Намиб, Гольфстрим и Куросио, ' +
      'карст и термокарст, байкальская и каледонская складчатости. После серии вопросов — таблица отличий.'));
    var list = Quiz.h('div', 'pair-list');
    DB().forEach(function (p) {
      var b = Quiz.h('button', 'pair-btn', p.a + ' ↔ ' + p.b);
      b.onclick = function () { startPair(document.getElementById('view'), p.id); };
      list.appendChild(b);
    });
    intro.appendChild(list);
    Quiz.nextBtn(intro, '▶ Случайная пара', function () { startPair(document.getElementById('view'), null); });
    container.appendChild(intro);
  }

  window.TwinsView = {
    render: render,
    renderQuestion: renderQuestion,
    startPair: function (id) { startPair(document.getElementById('view'), id); }
  };
  App.registerView('twins', { render: render });
})();
