/* Модуль «Тесты»: развлекательные тесты личности.
   «Какая страна тебе подходит» — 9 вопросов про образ жизни, 34 страны-результата.
   «Ты как страна» — 8 вопросов про поведение, 18 характеров-стереотипов. */
(function () {
  'use strict';

  var MODE = {
    life: 'Какая страна тебе подходит',
    beh: 'Ты как страна'
  };
  var FLAG = function (iso, name, size) {
    return '<img class="flag-img" src="https://flagcdn.com/' + (size || 'w160') + '/' + iso +
      '.png" alt="Флаг: ' + name + '">';
  };

  var mode = 'life';
  var started = false;
  var idx = 0;
  var scores = {};
  var answers = [];

  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function resultsFor(m) { return m === 'life' ? window.PERSONA_COUNTRIES : window.PERSONA_BEH_RESULTS; }

  function startQuiz() {
    started = true;
    idx = 0;
    scores = {};
    answers = [];
  }

  function topResults(m) {
    var list = resultsFor(m).slice();
    list.sort(function (a, b) {
      var sa = scores[a.i] || 0, sb = scores[b.i] || 0;
      if (sb !== sa) return sb - sa;
      return 0;
    });
    return list;
  }

  function renderQuestion(container) {
    var qs = window.PERSONA_QUESTIONS[mode];
    var q = qs[idx];
    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head',
      '<span class="q-tag">' + MODE[mode] + ' · вопрос ' + (idx + 1) + ' из ' + qs.length + '</span>'));
    card.appendChild(Quiz.h('p', 'q-ask', q[0]));

    var wrap = Quiz.h('div', 'q-options');
    q[1].forEach(function (opt) {
      var b = Quiz.h('button', 'opt-btn', opt[0]);
      b.type = 'button';
      b.onclick = function () {
        opt[1].forEach(function (add) {
          scores[add[0]] = (scores[add[0]] || 0) + add[1];
        });
        answers.push(opt[0]);
        App.addXP(3);
        idx += 1;
        if (idx >= qs.length) App.addXP(10);
        render(container);
      };
      wrap.appendChild(b);
    });
    card.appendChild(wrap);
    container.appendChild(card);
  }

  function renderResult(container) {
    var top = topResults(mode);
    var first = top[0];
    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">' + MODE[mode] + ' · твой результат</span>'));
    card.appendChild(Quiz.h('div', 'world-photo-holder', FLAG(first.i, first.c)));
    card.appendChild(Quiz.h('p', 'q-ask', first.c));
    card.appendChild(Quiz.h('p', '', first.d));

    var others = top.slice(1, 3).map(function (r) { return r.c; });
    if (others.length) {
      card.appendChild(Quiz.h('p', 'muted', 'Также тебе близки: ' + others.join(', ') + '.'));
    }
    card.appendChild(Quiz.h('p', 'muted',
      'Это развлекательный тест: страны большие, а люди разные — но направление подсказать может.'));

    var wrap = Quiz.h('div', 'q-options');
    var again = Quiz.h('button', 'opt-btn', 'Пройти ещё раз');
    again.type = 'button';
    again.onclick = function () { startQuiz(); render(container); };
    wrap.appendChild(again);
    var other = Quiz.h('button', 'opt-btn', MODE[mode === 'life' ? 'beh' : 'life']);
    other.type = 'button';
    other.onclick = function () {
      mode = mode === 'life' ? 'beh' : 'life';
      startQuiz();
      render(container);
    };
    wrap.appendChild(other);
    card.appendChild(wrap);
    container.appendChild(card);
  }

  function renderStart(container) {
    var qs = window.PERSONA_QUESTIONS[mode];
    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('p', 'q-ask', MODE[mode] + ': ' + qs.length + ' вопросов, ' +
      resultsFor(mode).length + ' вариантов результата.'));
    var wrap = Quiz.h('div', 'q-options');
    var go = Quiz.h('button', 'opt-btn', 'Начать тест');
    go.type = 'button';
    go.onclick = function () { startQuiz(); render(container); };
    wrap.appendChild(go);
    card.appendChild(wrap);
    container.appendChild(card);
  }

  function render(container) {
    Quiz.clear(container);
    if (window.MapView) window.MapView.cleanupMaps();

    var intro = Quiz.h('div', 'q-card intro');
    intro.appendChild(Quiz.h('h1', '', 'Тесты: страна и характер'));
    intro.appendChild(Quiz.h('p', 'muted',
      'Развлекательные тесты: «Какая страна тебе подходит» — по образу жизни, климату, темпу и вкусам; ' +
      '«Ты как страна» — по поведению и привычкам. Результат — с флагом и пояснением.'));
    container.appendChild(intro);

    var tabs = Quiz.h('div', 'q-options');
    Object.keys(MODE).forEach(function (m) {
      var b = Quiz.h('button', 'chip-btn' + (m === mode ? ' active' : ''), MODE[m]);
      b.type = 'button';
      b.onclick = function () {
        mode = m;
        startQuiz();
        render(container);
      };
      tabs.appendChild(b);
    });
    container.appendChild(tabs);

    if (!started) { renderStart(container); return; }
    if (idx >= window.PERSONA_QUESTIONS[mode].length) { renderResult(container); return; }
    renderQuestion(container);
  }

  App.registerView('persona', { render: render });
})();
