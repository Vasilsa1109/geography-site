/* Модуль «Координаты»: определи объект по географическим координатам.
   Классика олимпиад: 28° с.ш., 87° в.д. — что там? Варианты — из того же типа объектов. */
(function () {
  'use strict';

  var stats = { answered: 0, right: 0 };

  function DB() { return window.COORDS_DB || []; }
  function byId(o) { return o.id; }

  function types() {
    var seen = {};
    DB().forEach(function (o) { seen[o.t] = 1; });
    return Object.keys(seen);
  }

  function render(container) {
    Quiz.clear(container);
    var intro = Quiz.h('div', 'q-card intro');
    intro.appendChild(Quiz.h('h1', '', 'Координаты'));
    intro.appendChild(Quiz.h('p', 'muted',
      'Умение читать координаты — мастхэв олимпиадника: определите, что находится в точке ' +
      '"28° с.ш., 87° в.д.". Широта первая (с.ш./ю.ш.), долгота вторая (в.д./з.д.). ' +
      'Всего ' + DB().length + ' заданий: горы и вулканы, водоёмы, проливы и каналы, пустыни, острова и места.'));
    if (stats.answered) {
      intro.appendChild(Quiz.h('p', 'muted', 'В этой сессии: ' + stats.right + ' из ' + stats.answered + ' правильных.'));
    }
    container.appendChild(intro);
    runQuestion(container);
  }

  function runQuestion(container) {
    var q = Quiz.pickFresh('coords-q', DB(), byId);
    if (!q) return;
    var same = DB().filter(function (o) { return o.id !== q.id && o.t === q.t; });
    var rest = DB().filter(function (o) { return o.id !== q.id; });
    var src = same.length >= 3 ? same : rest;
    var distr = Quiz.pickN(src, 3);
    var opts = Quiz.shuffle(distr.map(function (o) { return o.n; }).concat([q.n]));

    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Координаты · ' + q.t + '</span>'));
    card.appendChild(Quiz.h('p', 'q-ask', 'Что находится в точке <b>' + q.cs + '</b>?'));
    var wrap = Quiz.h('div', 'q-options');
    card.appendChild(wrap);
    container.appendChild(card);

    opts.forEach(function (opt) {
      var b = Quiz.h('button', 'opt-btn', opt);
      b.type = 'button';
      b.onclick = function () {
        var right = opt === q.n;
        stats.answered += 1;
        if (right) stats.right += 1;
        b.className = right ? 'opt-btn chosen-right' : 'opt-btn chosen-wrong';
        if (!right) {
          Array.prototype.forEach.call(wrap.children, function (o) {
            if (o.innerHTML === q.n) o.className = 'opt-btn chosen-right';
          });
        }
        Array.prototype.forEach.call(wrap.children, function (o) { o.disabled = true; });
        Quiz[right ? 'ok' : 'fail']();
        App.registerAnswer('coords', q.id, right, 'Координаты', q.t, 10);
        Quiz.feedback(container, right, q.n, q.e);
        Quiz.nextBtn(container, 'Дальше →', function () { render(container); });
      };
      wrap.appendChild(b);
    });
  }

  App.registerView('coords', { render: render });
})();
