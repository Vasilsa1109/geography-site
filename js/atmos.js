/* Модуль «Атмосфера»: физическая география атмосферы и климата.
   Режимы: Квиз (варианты), Термины (собери пару), Ввод (впиши термин), Эксперт (олимпиадные задания).
   Вопросы не повторяются (Quiz.pickFresh). Ошибки попадают в колоду повторения. */
(function () {
  'use strict';

  var TAB = { quiz: 'Квиз', terms: 'Термины', input: 'Ввод', expert: 'Эксперт' };
  var mode = 'quiz';
  var stats = { answered: 0, right: 0 };

  function DB() { return window.ATMO_DB || []; }
  function TERMS() { return window.ATMO_TERMS || []; }
  function HARD() { return window.ATMO_HARD || []; }
  function byId(o) { return o.id; }
  function byN(o) { return o.n; }

  function norm(s) {
    return (s || '').toLowerCase()
      .replace(/ё/g, 'е')
      .replace(/[’'\u0060´«»".,()\-–—]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function matchesAny(user, values) {
    var u = norm(user);
    if (u.length < 2) return false;
    for (var i = 0; i < values.length; i++) {
      var v = norm(values[i]);
      if (!v) continue;
      if (u === v) return true;
      if (u.length >= 4 && v.indexOf(u) !== -1) return true;
      var words = v.split(' ');
      for (var j = 0; j < words.length; j++) {
        if (words[j].length >= 5 && u.indexOf(words[j]) !== -1) return true;
      }
    }
    return false;
  }

  function render(container) {
    Quiz.clear(container);
    var nQuiz = DB().length, nTerms = TERMS().length, nHard = HARD().length;
    var intro = Quiz.h('div', 'q-card intro');
    intro.appendChild(Quiz.h('h1', '', 'Атмосфера'));
    intro.appendChild(Quiz.h('p', 'muted',
      'Физическая география атмосферы: общая циркуляция (пассаты, муссоны, ячейки Хэдли и Феррела), ' +
      'барические пояса, фронты и циклоны, осадки, влажность, парниковый эффект и озон. ' +
      'Всего ' + nQuiz + ' + ' + nTerms + ' + ' + nHard + ' заданий: квиз, пары терминов, ввод ответа и эксперт.'));
    if (stats.answered) {
      intro.appendChild(Quiz.h('p', 'muted', 'В этой сессии: ' + stats.right + ' из ' + stats.answered + ' правильных.'));
    }
    container.appendChild(intro);

    var tabs = Quiz.h('div', 'q-options');
    Object.keys(TAB).forEach(function (m) {
      var b = Quiz.h('button', 'chip-btn' + (m === mode ? ' active' : ''), TAB[m]);
      b.type = 'button';
      b.onclick = function () { mode = m; render(container); };
      tabs.appendChild(b);
    });
    container.appendChild(tabs);

    if (mode === 'quiz') { if (DB().length) runQuestion(container, DB(), 'Квиз', 10); }
    else if (mode === 'expert') { if (HARD().length) runQuestion(container, HARD(), 'Эксперт', 15); }
    else if (mode === 'terms') runPairs(container);
    else runInput(container);
  }

  /* ---------- Квиз и Эксперт ---------- */
  function runQuestion(container, pool, label, xp) {
    var key = 'atmo-' + label.toLowerCase();
    var q = Quiz.pickFresh(key, pool, byId);
    if (!q) return;
    var options = q.options.map(function (t, i) { return { t: t, right: i === q.a }; });
    options = Quiz.shuffle(options);

    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Атмосфера · ' + label + '</span>'));
    card.appendChild(Quiz.h('p', 'q-ask', q.q));
    var wrap = Quiz.h('div', 'q-options');
    card.appendChild(wrap);
    container.appendChild(card);

    options.forEach(function (opt) {
      var b = Quiz.h('button', 'opt-btn', opt.t);
      b.type = 'button';
      b.onclick = function () {
        var right = opt.right;
        stats.answered += 1;
        if (right) {
          stats.right += 1;
          b.className = 'opt-btn chosen-right';
        } else {
          b.className = 'opt-btn chosen-wrong';
          Array.prototype.forEach.call(wrap.children, function (o) {
            if (o.innerHTML === q.options[q.a]) o.className = 'opt-btn chosen-right';
          });
        }
        Array.prototype.forEach.call(wrap.children, function (o) { o.disabled = true; });
        App.registerAnswer('atmo', key + '|' + q.id, right, 'Атмосфера', label, xp);
        Quiz.feedback(container, right, q.options[q.a], q.e);
        Quiz.nextBtn(container, 'Дальше →', function () { render(container); });
      };
      wrap.appendChild(b);
    });
  }

  /* ---------- Термины: собери пару ---------- */
  function runPairs(container) {
    var chosen = Quiz.pickN(TERMS(), 5);
    var left = Quiz.shuffle(chosen.slice());
    var right = Quiz.shuffle(chosen.slice());
    var pickedLeft = null;
    var solved = 0;

    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Атмосфера · термины</span>'));
    card.appendChild(Quiz.h('p', 'q-ask', 'Соедини термин и определение. Правильная пара остаётся зелёной.'));
    var status = Quiz.h('p', 'q-hint muted', 'Собрано пар: 0 из 5');
    card.appendChild(status);

    var colL = Quiz.h('div', 'topo-col');
    var colR = Quiz.h('div', 'topo-col');
    var grid = Quiz.h('div', 'topo-pair');
    grid.appendChild(colL);
    grid.appendChild(colR);
    card.appendChild(grid);
    container.appendChild(card);

    function tryMatch(lb, rb) {
      if (lb._t === rb._t) {
        lb.className = 'pair-btn chosen-right';
        rb.className = 'pair-btn chosen-right';
        lb.disabled = true;
        rb.disabled = true;
        solved += 1;
        if (solved >= 5) {
          App.addXP(10);
          status.innerHTML = 'Все 5 пар собраны! +10 XP';
          Quiz.nextBtn(card, 'Новая пятёрка →', function () { render(container); });
        } else {
          status.innerHTML = 'Собрано пар: ' + solved + ' из 5';
        }
      } else {
        lb.className = 'pair-btn chosen-wrong';
        rb.className = 'pair-btn chosen-wrong';
        setTimeout(function () {
          if (lb.className.indexOf('chosen-right') === -1) lb.className = 'pair-btn';
          if (rb.className.indexOf('chosen-right') === -1) rb.className = 'pair-btn';
        }, 450);
      }
    }

    left.forEach(function (t) {
      var b = Quiz.h('button', 'pair-btn', t.n);
      b.type = 'button';
      b._t = t;
      b.onclick = function () {
        if (b.disabled) return;
        if (pickedLeft === b) { pickedLeft.className = 'pair-btn'; pickedLeft = null; return; }
        if (pickedLeft) pickedLeft.className = 'pair-btn';
        pickedLeft = b;
        b.className = 'pair-btn selected';
      };
      colL.appendChild(b);
    });
    right.forEach(function (t) {
      var b = Quiz.h('button', 'pair-btn', t.d);
      b.type = 'button';
      b._t = t;
      b.onclick = function () {
        if (b.disabled) return;
        if (!pickedLeft) return;
        var lb = pickedLeft;
        pickedLeft = null;
        tryMatch(lb, b);
      };
      colR.appendChild(b);
    });
  }

  /* ---------- Ввод: вписать термин по определению ---------- */
  function runInput(container) {
    var t = Quiz.pickFresh('atmo-input', TERMS(), byN);
    if (!t) return;

    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Атмосфера · ввод</span>'));
    card.appendChild(Quiz.h('p', 'q-ask', 'О чём речь? <b>' + t.d + '</b> — впиши термин.'));
    var row = Quiz.h('div', 'answer-row');
    var input = document.createElement('input');
    input.className = 'text-input';
    input.type = 'text';
    input.placeholder = 'Термин';
    input.autocomplete = 'off';
    row.appendChild(input);
    card.appendChild(row);
    var check = Quiz.h('button', 'primary next-btn', 'Проверить');
    check.type = 'button';
    check.onclick = function () {
      var ok = matchesAny(input.value, [t.n]);
      input.disabled = true;
      check.disabled = true;
      stats.answered += 1;
      if (ok) stats.right += 1;
      Quiz.feedback(container, ok, t.n, t.n + ' — ' + t.d + '.');
      App.registerAnswer('atmo', 'input|' + t.n, ok, 'Атмосфера', 'Ввод', 12);
      Quiz.nextBtn(container, 'Дальше →', function () { render(container); });
    };
    card.appendChild(check);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') check.click(); });
    container.appendChild(card);
  }

  App.registerView('atmo', { render: render });
})();
