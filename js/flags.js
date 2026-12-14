/* Модуль «Флаги»: три режима — угадай страну по флагу, найди флаг страны,
   угадай столицу по флагу. Изображения — flagcdn.com (уже разрешён в CSP). */
(function () {
  'use strict';

  var MODES = { quiz: 'Что за страна?', rev: 'Какой флаг?', caps: 'Столицы' };
  var mode = 'quiz';
  var stats = { answered: 0, right: 0 };

  function DB() { return window.FLAGS_DB || []; }
  function flagUrl(c) { return 'https://flagcdn.com/w320/' + c + '.png'; }
  function label(o) { return o.n + ' (' + o.cont + ')'; }

  function render(container) {
    Quiz.clear(container);
    var intro = Quiz.h('div', 'q-card intro');
    intro.appendChild(Quiz.h('h1', '', 'Флаги'));
    intro.appendChild(Quiz.h('p', 'muted',
      'Флаги — олимпиадная классика по картинкам: узнай страну по флагу, найди флаг страны, ' +
      'вспомни столицу. Особое внимание — похожим флагам: Нидерланды–Люксембург–Россия, ' +
      'Индонезия–Монако–Польша, Швеция–Норвегия. Всего ' + DB().length + ' стран.'));
    if (stats.answered) {
      intro.appendChild(Quiz.h('p', 'muted', 'В этой сессии: ' + stats.right + ' из ' + stats.answered + ' правильных.'));
    }
    container.appendChild(intro);

    var tabs = Quiz.h('div', 'q-options');
    Object.keys(MODES).forEach(function (m) {
      var b = Quiz.h('button', 'chip-btn' + (m === mode ? ' active' : ''), MODES[m]);
      b.type = 'button';
      b.onclick = function () { mode = m; render(container); };
      tabs.appendChild(b);
    });
    container.appendChild(tabs);

    if (!DB().length) return;
    if (mode === 'quiz') runQuiz(container);
    else if (mode === 'rev') runRev(container);
    else runCaps(container);
  }

  function distractors(target, pool) {
    var same = pool.filter(function (o) { return o.c !== target.c && o.cont === target.cont; });
    var rest = pool.filter(function (o) { return o.c !== target.c; });
    var src = same.length >= 3 ? same : rest;
    var out = Quiz.pickN(src, 3);
    var guard = 0;
    while (out.length < 3 && guard++ < 50) {
      var cand = Quiz.pick(rest);
      if (cand && out.indexOf(cand) === -1) out.push(cand);
    }
    return out;
  }

  function answerFlow(container, target, right, chosenText, explainHtml) {
    stats.answered += 1;
    if (right) stats.right += 1;
    Quiz[right ? 'ok' : 'fail']();
    App.registerAnswer('flags', mode + '|' + target.c, right, 'Флаги', MODES[mode], 10);
    Quiz.feedback(container, right, target.n, explainHtml || (target.n + ' — ' + target.cont + ', столица ' + target.cap + '.'));
    Quiz.nextBtn(container, 'Дальше →', function () { render(container); });
  }

  function runQuiz(container) {
    var target = Quiz.pickFresh('flags-quiz', DB(), function (o) { return o.c; });
    if (!target) return;
    var opts = Quiz.shuffle(distractors(target, DB()).concat([target]));

    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Флаги · что за страна?</span>'));
    card.appendChild(Quiz.h('p', 'q-ask', 'Какой стране принадлежит этот флаг?'));
    var ph = Quiz.h('div', 'world-photo-holder');
    var im = document.createElement('img');
    im.className = 'world-photo';
    im.src = flagUrl(target.c);
    im.alt = 'флаг';
    im.loading = 'lazy';
    ph.appendChild(im);
    card.appendChild(ph);
    var wrap = Quiz.h('div', 'q-options');
    card.appendChild(wrap);
    container.appendChild(card);

    opts.forEach(function (o) {
      var b = Quiz.h('button', 'opt-btn', label(o));
      b.type = 'button';
      b.onclick = function () {
        var right = o.c === target.c;
        b.className = right ? 'opt-btn chosen-right' : 'opt-btn chosen-wrong';
        Array.prototype.forEach.call(wrap.children, function (x) { x.disabled = true; });
        if (!right) {
          Array.prototype.forEach.call(wrap.children, function (x) {
            if (x.innerHTML === label(target)) x.className = 'opt-btn chosen-right';
          });
        }
        answerFlow(container, target, right);
      };
      wrap.appendChild(b);
    });
  }

  function runRev(container) {
    var target = Quiz.pickFresh('flags-rev', DB(), function (o) { return o.c; });
    if (!target) return;
    var tiles = Quiz.shuffle(distractors(target, DB()).concat([target]));
    Quiz.ensurePicStyle();

    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Флаги · какой флаг?</span>'));
    card.appendChild(Quiz.h('p', 'q-ask', 'Найди флаг страны: <b>' + target.n + '</b>'));
    var grid = Quiz.h('div', 'pic-grid');
    card.appendChild(grid);
    container.appendChild(card);
    var answered = false;

    tiles.forEach(function (t) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'pic-tile';
      b._c = t.c;
      var ph = Quiz.h('div', 'world-photo-holder');
      var im = document.createElement('img');
      im.className = 'world-photo';
      im.src = flagUrl(t.c);
      im.alt = '?';
      im.loading = 'lazy';
      ph.appendChild(im);
      b.appendChild(ph);
      b.appendChild(Quiz.h('div', 'pic-label', t.n));
      b.onclick = function () {
        if (answered) return;
        answered = true;
        var right = t.c === target.c;
        Array.prototype.forEach.call(grid.children, function (tile) {
          tile.disabled = true;
          tile.classList.add('revealed');
          if (tile._c === target.c) tile.classList.add('chosen-right');
        });
        if (!right) b.classList.add('chosen-wrong');
        answerFlow(container, target, right, t.n);
      };
      grid.appendChild(b);
    });
  }

  function runCaps(container) {
    var target = Quiz.pickFresh('flags-caps', DB(), function (o) { return o.c; });
    if (!target) return;
    var others = DB().filter(function (o) { return o.c !== target.c && o.cap !== target.cap; });
    var opts = Quiz.shuffle(Quiz.pickN(others, 3).map(function (o) { return o.cap; }).concat([target.cap]));

    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Флаги · столицы</span>'));
    card.appendChild(Quiz.h('p', 'q-ask', 'Какая столица у страны с этим флагом?'));
    var ph = Quiz.h('div', 'world-photo-holder');
    var im = document.createElement('img');
    im.className = 'world-photo';
    im.src = flagUrl(target.c);
    im.alt = 'флаг';
    im.loading = 'lazy';
    ph.appendChild(im);
    card.appendChild(ph);
    var wrap = Quiz.h('div', 'q-options');
    card.appendChild(wrap);
    container.appendChild(card);

    opts.forEach(function (cap) {
      var b = Quiz.h('button', 'opt-btn', cap);
      b.type = 'button';
      b.onclick = function () {
        var right = cap === target.cap;
        b.className = right ? 'opt-btn chosen-right' : 'opt-btn chosen-wrong';
        Array.prototype.forEach.call(wrap.children, function (x) { x.disabled = true; });
        if (!right) {
          Array.prototype.forEach.call(wrap.children, function (x) {
            if (x.innerHTML === target.cap) x.className = 'opt-btn chosen-right';
          });
        }
        answerFlow(container, target, right, cap, target.n + ' — ' + target.cont + ', столица <b>' + target.cap + '</b>.');
      };
      wrap.appendChild(b);
    });
  }

  App.registerView('flags', { render: render });
})();
