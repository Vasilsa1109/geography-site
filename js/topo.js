/* Модуль «Топонимика»: значения и происхождение географических названий.
   Режимы: Угадай (варианты, в обе стороны), Собери пару (соединить название и значение), Справочник. */
(function () {
  'use strict';

  var TAB = { quiz: 'Угадай', pairs: 'Собери пару', ref: 'Справочник' };
  var mode = 'quiz';
  var stats = { answered: 0, right: 0 };

  function DB() { return window.TOPO || []; }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function render(container) {
    Quiz.clear(container);
    var intro = Quiz.h('div', 'q-card intro');
    intro.appendChild(Quiz.h('h1', '', 'Топонимика'));
    intro.appendChild(Quiz.h('p', 'muted',
      'Что значат географические названия — классика олимпиад: Коста-Рика, Пакистан, -стан, -пур, -честер. ' +
      'Всего ' + DB().length + ' названий в ' + Object.keys(window.TOPO_CATS).length + ' темах.'));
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

    if (!DB().length) return;
    if (mode === 'quiz') runQuiz(container);
    else if (mode === 'pairs') runPairs(container);
    else runRef(container);
  }

  /* ---------- Угадай ---------- */
  function runQuiz(container) {
    var t = Quiz.pickFresh('topo-quiz', DB(), function (o) { return o.n; });
    var rev = Math.random() < 0.4;
    var sameK = DB().filter(function (o) { return o.k === t.k; });
    var pool = sameK.length >= 4 ? sameK : DB();
    var others = [];
    var guard = 0;
    while (others.length < 3 && guard++ < 100) {
      var cand = pick(pool);
      if (cand !== t && cand.m !== t.m && others.indexOf(cand) === -1) others.push(cand);
    }
    while (others.length < 3) {
      var extra = pick(DB());
      if (extra !== t && others.indexOf(extra) === -1) others.push(extra);
    }
    var answer = rev ? t.n : t.m;
    var options = Quiz.shuffle(others.map(function (o) { return rev ? o.n : o.m; }).concat([answer]));

    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Топонимика · ' + (rev ? 'что это?' : t.k) + '</span>'));
    card.appendChild(Quiz.h('p', 'q-ask', rev ? 'Как называется: ' + t.m + '?' : 'Что значит: ' + t.n + '?'));
    var wrap = Quiz.h('div', 'q-options');
    card.appendChild(wrap);
    container.appendChild(card);

    options.forEach(function (opt) {
      var b = Quiz.h('button', 'opt-btn', opt);
      b.type = 'button';
      b.onclick = function () {
        var right = opt === answer;
        stats.answered += 1;
        if (right) {
          stats.right += 1;
          App.addXP(3);
          b.className = 'opt-btn chosen-right';
        } else {
          b.className = 'opt-btn chosen-wrong';
          Array.prototype.forEach.call(wrap.children, function (o) {
            if (o.innerHTML === answer) o.className = 'opt-btn chosen-right';
          });
        }
        Array.prototype.forEach.call(wrap.children, function (o) { o.disabled = true; });
        card.appendChild(Quiz.h('p', 'muted', t.n + ' — ' + t.m + '. ' + (t.d || '')));
        Quiz.nextBtn(card, 'Дальше →', function () { render(container); });
      };
      wrap.appendChild(b);
    });
  }

  /* ---------- Собери пару ---------- */
  function runPairs(container) {
    var chosen = Quiz.pickN(DB(), 5);
    var left = Quiz.shuffle(chosen.slice());
    var right = Quiz.shuffle(chosen.slice());
    var pickedLeft = null;
    var solved = 0;

    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Топонимика · собери пару</span>'));
    card.appendChild(Quiz.h('p', 'q-ask', 'Соедини название и значение. Правильная пара остаётся зелёной.'));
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
      var b = Quiz.h('button', 'pair-btn', t.m);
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

  /* ---------- Справочник ---------- */
  function runRef(container) {
    var cats = window.TOPO_CATS;
    Object.keys(cats).forEach(function (ck) {
      var items = DB().filter(function (t) { return t.k === cats[ck]; });
      if (!items.length) return;
      var card = Quiz.h('div', 'q-card');
      card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">' + cats[ck] + ' · ' + items.length + '</span>'));
      var list = Quiz.h('ul', 'clue-list');
      items.forEach(function (t) {
        var li = document.createElement('li');
        li.innerHTML = '<b>' + t.n + '</b> — ' + t.m + (t.d ? '. <span class="muted">' + t.d + '</span>' : '');
        list.appendChild(li);
      });
      card.appendChild(list);
      container.appendChild(card);
    });
  }

  App.registerView('topo', { render: render });
})();
