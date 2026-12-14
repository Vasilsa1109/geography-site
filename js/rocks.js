/* Модуль «Породы и время»: минералы и горные породы, геохронологическая шкала,
   история городов и стран. Четыре вкладки, вопросы не повторяются (Quiz.pickFresh). */
(function () {
  'use strict';

  var TAB = { rocks: 'Породы и минералы', geotime: 'Геохронология', cities: 'Города и судьбы', pics: 'Фото пород' };
  var mode = 'rocks';
  var stats = { answered: 0, right: 0 };

  function DBS() {
    return { rocks: window.ROCKS_DB || [], geotime: window.GEO_TIME_DB || [], cities: window.PLACE_HISTORY_DB || [] };
  }
  function byId(o) { return o.id; }

  function render(container) {
    Quiz.clear(container);
    var db = DBS();
    var intro = Quiz.h('div', 'q-card intro');
    intro.appendChild(Quiz.h('h1', '', 'Породы и время'));
    intro.appendChild(Quiz.h('p', 'muted',
      'Минералы и горные породы (шкала Мооса, руды, метаморфизм), геохронологическая шкала ' +
      '(от архея до четвертичного периода), история городов: когда возник, когда пик, ' +
      'почему богат или беден, плюс фото-режим «узнай породу вживую». Всего ' +
      db.rocks.length + ' + ' + db.geotime.length + ' + ' + db.cities.length + ' заданий и ' + PICPOOL().length + ' фото.'));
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

    if (!db[mode].length && mode !== 'pics') return;
    if (mode === 'pics') runPhoto(container);
    else runQuestion(container, db[mode]);
  }

  /* ---------- Фото пород: узнавание по снимкам ---------- */
  function PICPOOL() {
    return (window.ROCKS_PICS || []).map(function (o) {
      return { id: 'rkp|' + o.n, name: o.n, sub: 'породы и минералы', hint: o.d || '', wiki: o.w || o.n };
    });
  }

  function runPhoto(container) {
    var holder = Quiz.h('div');
    container.appendChild(holder);
    function next() {
      PhotoQuiz.run(holder, {
        items: PICPOOL(),
        deckKey: 'rocks-photo',
        module: 'rocks',
        region: 'Породы и время',
        topic: 'Фото пород',
        tag: 'Породы и время · фото',
        askHtml: function (t) { return 'Найди фотографию: <b>' + t.name + '</b>'; },
        reverseAsk: 'Какая порода или минерал на фото?',
        reverse: Math.random() < 0.5,
        points: 10,
        onDone: function () { render(container); }
      });
    }
    next();
  }

  function runQuestion(container, pool) {
    var key = 'rocks-' + mode;
    var q = Quiz.pickFresh(key, pool, byId);
    if (!q) return;
    var options = q.options.map(function (t, i) { return { t: t, right: i === q.a }; });
    options = Quiz.shuffle(options);

    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Породы и время · ' + TAB[mode] + '</span>'));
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
        App.registerAnswer('rocks', key + '|' + q.id, right, 'Породы и время', TAB[mode], 10);
        Quiz.feedback(container, right, q.options[q.a], q.e);
        Quiz.nextBtn(container, 'Дальше →', function () { render(container); });
      };
      wrap.appendChild(b);
    });
  }

  App.registerView('rocks', { render: render });
})();
