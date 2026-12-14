/* Модуль «Границы и соседи»: кто граничит, кто лишний, сколько соседей, столицы.
   Все вопросы генерируются из базы — не повторяются. */
(function () {
  'use strict';

  var TAB = { notnb: 'Кто лишний?', nb: 'Кто сосед?', count: 'Сколько границ?', cap: 'Столицы' };
  var mode = 'notnb';
  var stats = { answered: 0, right: 0 };

  function DB() { return window.BORDERS_DB || []; }
  function byN(o) { return o.n; }
  function find(name) {
    return DB().filter(function (o) { return o.n === name; })[0];
  }

  function render(container) {
    Quiz.clear(container);
    var intro = Quiz.h('div', 'q-card intro');
    intro.appendChild(Quiz.h('h1', '', 'Границы и соседи'));
    intro.appendChild(Quiz.h('p', 'muted',
      'Сухопутные соседи — любимая олимпиадная тема с ловушками: Бразилия граничит с Францией, ' +
      'Испания — с Марокко, у Канады один сосед, у России — 14. Всего ' + DB().length + ' стран.'));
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

    if (mode === 'notnb') runNotNb(container);
    else if (mode === 'nb') runNb(container);
    else if (mode === 'count') runCount(container);
    else runCaps(container);
  }

  function finish(container, right, title, explain, qid, xp) {
    stats.answered += 1;
    if (right) stats.right += 1;
    Quiz[right ? 'ok' : 'fail']();
    App.registerAnswer('borders', qid, right, 'Границы и соседи', TAB[mode], xp);
    Quiz.feedback(container, right, title, explain);
    Quiz.nextBtn(container, 'Дальше →', function () { render(container); });
  }

  function markOptions(wrap, opts, chosen, answer) {
    opts.forEach(function (opt) {
      var b = Quiz.h('button', 'opt-btn', opt);
      b.type = 'button';
      b.onclick = function () { chosen(opt, b); };
      wrap.appendChild(b);
    });
  }

  function reveal(wrap, answer) {
    Array.prototype.forEach.call(wrap.children, function (o) { o.disabled = true; });
    Array.prototype.forEach.call(wrap.children, function (o) {
      if (o.innerHTML === answer) o.className = 'opt-btn chosen-right';
    });
  }

  function runNotNb(container) {
    var pool = DB().filter(function (o) { return o.nbr.length >= 3; });
    var x = Quiz.pickFresh('b-notnb', pool, byN);
    if (!x) return;
    var ins = Quiz.pickN(x.nbr, 3);
    var outPool = DB().filter(function (o) { return o.n !== x.n && x.nbr.indexOf(o.n) === -1; });
    var outsider = Quiz.pick(outPool);
    if (!outsider || ins.length < 3) { runNotNb(container); return; }
    var opts = Quiz.shuffle(ins.map(function (n) { return n; }).concat([outsider.n]));
    var ans = outsider.n;

    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Соседи · кто лишний?</span>'));
    card.appendChild(Quiz.h('p', 'q-ask', 'Какая страна <b>НЕ</b> граничит с <b>' + x.n + '</b> по суше?'));
    var wrap = Quiz.h('div', 'q-options');
    card.appendChild(wrap);
    container.appendChild(card);

    markOptions(wrap, opts, function (opt, b) {
      var right = opt === ans;
      reveal(wrap, ans);
      if (!right) b.className = 'opt-btn chosen-wrong';
      finish(container, right, x.n + ' граничит с: ' + x.nbr.join(', ') + '.',
        x.e || '', 'notnb|' + x.n, 10);
    }, ans);
  }

  function runNb(container) {
    var x = Quiz.pickFresh('b-nb', DB(), byN);
    if (!x) return;
    var inPool = x.nbr.filter(function (n) { return find(n); });
    var ins = Quiz.pickN(inPool, 1);
    var outPool = DB().filter(function (o) { return o.n !== x.n && x.nbr.indexOf(o.n) === -1; });
    var outs = Quiz.pickN(outPool, 3);
    if (!ins.length || outs.length < 3) { runNb(container); return; }
    var opts = Quiz.shuffle(outs.map(function (o) { return o.n; }).concat([ins[0]]));
    var ans = ins[0];

    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Соседи · кто сосед?</span>'));
    card.appendChild(Quiz.h('p', 'q-ask', 'С какой из этих стран граничит <b>' + x.n + '</b> по суше?'));
    var wrap = Quiz.h('div', 'q-options');
    card.appendChild(wrap);
    container.appendChild(card);

    markOptions(wrap, opts, function (opt, b) {
      var right = opt === ans;
      reveal(wrap, ans);
      if (!right) b.className = 'opt-btn chosen-wrong';
      finish(container, right, x.n + ' граничит с: ' + x.nbr.join(', ') + '.',
        x.e || '', 'nb|' + x.n, 10);
    }, ans);
  }

  function runCount(container) {
    var x = Quiz.pickFresh('b-count', DB(), byN);
    if (!x) return;
    var ans = String(x.nbr.length);
    var cand = [x.nbr.length - 2, x.nbr.length - 1, x.nbr.length + 1, x.nbr.length + 2, x.nbr.length + 3]
      .filter(function (v) { return v >= 0; });
    cand = Quiz.shuffle(cand).slice(0, 3);
    var opts = Quiz.shuffle(cand.map(String).concat([ans]));

    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Соседи · сколько границ?</span>'));
    card.appendChild(Quiz.h('p', 'q-ask', 'Сколько стран граничит с <b>' + x.n + '</b> по суше?'));
    var wrap = Quiz.h('div', 'q-options');
    card.appendChild(wrap);
    container.appendChild(card);

    markOptions(wrap, opts, function (opt, b) {
      var right = opt === ans;
      reveal(wrap, ans);
      if (!right) b.className = 'opt-btn chosen-wrong';
      finish(container, right, x.n + ': ' + x.nbr.length + (x.nbr.length === 1 ? ' сосед.' : ' соседей.'),
        (x.nbr.length ? 'Соседи: ' + x.nbr.join(', ') + '. ' : '') + (x.e || ''), 'count|' + x.n, 12);
    }, ans);
  }

  function runCaps(container) {
    var x = Quiz.pickFresh('b-caps', DB(), byN);
    if (!x) return;
    var others = DB().filter(function (o) { return o.n !== x.n && o.cap !== x.cap; });
    var opts = Quiz.shuffle(Quiz.pickN(others, 3).map(function (o) { return o.cap; }).concat([x.cap]));
    var ans = x.cap;

    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Соседи · столицы</span>'));
    card.appendChild(Quiz.h('p', 'q-ask', 'Какая столица у страны <b>' + x.n + '</b>?'));
    var wrap = Quiz.h('div', 'q-options');
    card.appendChild(wrap);
    container.appendChild(card);

    markOptions(wrap, opts, function (opt, b) {
      var right = opt === ans;
      reveal(wrap, ans);
      if (!right) b.className = 'opt-btn chosen-wrong';
      finish(container, right, x.n + ' — столица ' + x.cap + '.',
        'Соседи ' + x.n + ': ' + x.nbr.join(', ') + '. ' + (x.e || ''), 'caps|' + x.n, 10);
    }, ans);
  }

  App.registerView('borders', { render: render });
})();
