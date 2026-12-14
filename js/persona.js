/* Модуль «Тесты»: развлекательные тесты личности.
   «Какая страна тебе подходит» — 40 вопросов про образ жизни, 85 стран.
   «Ты как страна» — 40 вопросов про поведение, 85 характеров.
   Форматы: мини-тест (10 случайных вопросов) и большой тест (все 40).
   Часть вопросов мульти-выбор: можно отметить несколько вариантов сразу.
   Сходство считается как косинусная метрика между вектором ответов и профилем страны → процент. */
(function () {
  'use strict';

  var MODE = {
    life: 'Какая страна тебе подходит',
    beh: 'Ты как страна'
  };
  var LEN = {
    mini: 'Мини-тест · 10 вопросов',
    big: 'Большой тест'
  };
  var FLAG = function (iso, name, size) {
    return '<img class="flag-img" src="https://flagcdn.com/' + (size || 'w160') + '/' + iso +
      '.png" alt="Флаг: ' + name + '">';
  };

  var mode = 'life';
  var len = 'big';
  var started = false;
  var idx = 0;
  var scores = {};
  var queue = [];

  function resultsFor(m) {
    return window.PERSONA_COUNTRIES;
  }
  function profileOf(country, m) {
    return m === 'life' ? country.p : country.t;
  }

  function startQuiz() {
    started = true;
    idx = 0;
    scores = {};
    var qs = window.PERSONA_QUESTIONS[mode];
    queue = len === 'mini' ? Quiz.shuffle(qs).slice(0, Math.min(10, qs.length)) : Quiz.shuffle(qs);
  }

  function cosinePct(u, v) {
    var dot = 0, nu = 0, nv = 0, k;
    for (k in u) { nu += u[k] * u[k]; }
    for (k in v) { nv += v[k] * v[k]; }
    for (k in u) {
      if (v[k]) dot += u[k] * v[k];
    }
    if (!nu || !nv || !dot) return 0;
    return Math.round(100 * dot / (Math.sqrt(nu) * Math.sqrt(nv)));
  }

  function topResults(m) {
    var ranked = resultsFor(m).map(function (c) {
      return { c: c, pct: cosinePct(scores, profileOf(c, m)) };
    });
    ranked.sort(function (a, b) {
      if (b.pct !== a.pct) return b.pct - a.pct;
      return a.c.c < b.c.c ? -1 : 1;
    });
    return ranked;
  }

  function renderQuestion(container) {
    var qs = queue;
    var q = qs[idx];
    if (!q) { renderResult(container); return; }
    var isMulti = q[2] === 'multi';
    var selected = {};
    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head',
      '<span class="q-tag">' + MODE[mode] + ' · ' + LEN[len] + ' · вопрос ' + (idx + 1) + ' из ' + qs.length + '</span>'));
    card.appendChild(Quiz.h('div', 'q-progress',
      '<div class="q-progress-bar" style="width:' + Math.round(100 * idx / qs.length) + '%"></div>'));
    card.appendChild(Quiz.h('p', 'q-ask', q[0]));

    if (isMulti) card.appendChild(Quiz.h('p', 'q-hint', 'Можно выбрать несколько вариантов сразу.'));

    var wrap = Quiz.h('div', 'q-options');
    var confirmBtn = null;
    q[1].forEach(function (opt, oi) {
      var b = Quiz.h('button', 'opt-btn', opt[0]);
      b.type = 'button';
      b.onclick = function () {
        if (isMulti) {
          if (selected[oi]) { delete selected[oi]; b.className = 'opt-btn'; }
          else { selected[oi] = true; b.className = 'opt-btn selected'; }
          if (confirmBtn) confirmBtn.disabled = !Object.keys(selected).length;
          return;
        }
        var dims = opt[1];
        var k;
        for (k in dims) {
          scores[k] = (scores[k] || 0) + dims[k];
        }
        App.addXP(3);
        idx += 1;
        if (idx >= qs.length) App.addXP(10);
        render(container);
      };
      wrap.appendChild(b);
    });
    card.appendChild(wrap);

    if (isMulti) {
      confirmBtn = Quiz.h('button', 'opt-btn', 'Ответить');
      confirmBtn.type = 'button';
      confirmBtn.disabled = true;
      confirmBtn.onclick = function () {
        var any = false;
        q[1].forEach(function (opt, oi) {
          if (!selected[oi]) return;
          any = true;
          var k;
          for (k in opt[1]) {
            scores[k] = (scores[k] || 0) + opt[1][k];
          }
        });
        App.addXP(any ? 3 : 1);
        idx += 1;
        if (idx >= qs.length) App.addXP(10);
        render(container);
      };
      var act = Quiz.h('div', 'q-options');
      act.appendChild(confirmBtn);
      card.appendChild(act);
    }
    container.appendChild(card);
  }

  function copyText(text, btn) {
    var restore = function () {
      btn.innerHTML = 'Скопировано!';
      setTimeout(function () { btn.innerHTML = 'Скопировать результат'; }, 2000);
    };
    var fallback = function () {
      var ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (e) { /* нет доступа к буферу */ }
      document.body.removeChild(ta);
    };
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(restore, function () { fallback(); restore(); });
    } else {
      fallback();
      restore();
    }
  }

  function renderResult(container) {
    var ranked = topResults(mode);
    var first = ranked[0];
    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">' + MODE[mode] + ' · твой результат</span>'));
    card.appendChild(Quiz.h('div', 'world-photo-holder', FLAG(first.c.i, first.c.c)));
    card.appendChild(Quiz.h('p', 'q-ask', first.c.c + ' · сходство ' + first.pct + '%'));
    card.appendChild(Quiz.h('p', '', mode === 'life' ? first.c.d : first.c.b));

    var others = ranked.slice(1, 4).map(function (r) {
      return r.c.c + ' — ' + r.pct + '%';
    });
    if (others.length) {
      card.appendChild(Quiz.h('p', 'muted', 'Также тебе близки: ' + others.join(', ') + '.'));
    }
    card.appendChild(Quiz.h('p', 'muted',
      'Это развлекательный тест: страны большие, а люди разные — но направление подсказать может.'));

    var wrap = Quiz.h('div', 'q-options');
    var share = Quiz.h('button', 'opt-btn', 'Скопировать результат');
    share.type = 'button';
    share.onclick = function () {
      var others = ranked.slice(1, 4).map(function (r) { return r.c.c + ' (' + r.pct + '%)'; }).join(', ');
      copyText('Моя страна по тесту «' + MODE[mode] + '»: ' + first.c.c +
        ' — сходство ' + first.pct + '%. Также близки: ' + others + '.' +
        (typeof location !== 'undefined' && location.href ? ' Проверь себя: ' + location.href : ''), share);
    };
    wrap.appendChild(share);
    var again = Quiz.h('button', 'opt-btn', 'Пройти ещё раз');
    again.type = 'button';
    again.onclick = function () { startQuiz(); render(container); };
    wrap.appendChild(again);
    var flip = Quiz.h('button', 'opt-btn', len === 'mini' ? 'Большой тест (все вопросы)' : 'Мини-тест (10 вопросов)');
    flip.type = 'button';
    flip.onclick = function () {
      len = len === 'mini' ? 'big' : 'mini';
      startQuiz();
      render(container);
    };
    wrap.appendChild(flip);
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
    var total = window.PERSONA_QUESTIONS[mode].length;
    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('p', 'q-ask', MODE[mode] + ': ' + total + ' вопросов, ' +
      resultsFor(mode).length + ' вариантов результата. В конце — процент сходства.'));

    var lens = Quiz.h('div', 'q-options');
    Object.keys(LEN).forEach(function (l) {
      var b = Quiz.h('button', 'chip-btn' + (len === l ? ' active' : ''), LEN[l]);
      b.type = 'button';
      b.onclick = function () { len = l; render(container); };
      lens.appendChild(b);
    });
    card.appendChild(lens);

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
      '«Ты как страна» — по поведению и привычкам. Теперь в двух форматах: мини-тест из 10 случайных ' +
      'вопросов или большой тест на все 40. В некоторых вопросах можно отметить несколько вариантов сразу. ' +
      'Результат — флаг, описание и процент сходства.'));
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
    if (idx >= queue.length) { renderResult(container); return; }
    renderQuestion(container);
  }

  App.registerView('persona', { render: render });
})();
