/* Модуль «Породы и время»: минералы и горные породы, геохронологическая шкала,
   история городов и стран. Четыре вкладки, вопросы не повторяются (Quiz.pickFresh). */
(function () {
  'use strict';

  var TAB = { rocks: 'Породы и минералы', geotime: 'Геохронология', cities: 'Города и судьбы', pics: 'Минералы на фото' };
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
      '(от архея до четвертичного периода) и история городов: когда возник, когда пик, ' +
      'почему богат или беден. А ещё — определяй породы и минералы по фотографии. Всего ' +
      db.rocks.length + ' + ' + db.geotime.length + ' + ' + db.cities.length + ' заданий и ' +
      ((window.ROCKS_PICS || []).length) + ' фото-вопросов.'));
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

    if (mode === 'pics') { runPics(container); return; }
    if (!db[mode].length) return;
    runQuestion(container, db[mode]);
  }

  /* ---------- Минералы на фото: фото → выбери название ---------- */
  function runPics(container) {
    var pool = window.ROCKS_PICS || [];
    if (pool.length < 4) return;
    var q = Quiz.pickFresh('rocks-pics', pool, function (o) { return o.n; });
    var distr = Quiz.pickN(pool.filter(function (o) { return o.n !== q.n; }), 3);
    var options = Quiz.shuffle(distr.map(function (o) { return o.n; }).concat([q.n]));

    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Породы и время · минералы на фото</span>'));
    card.appendChild(Quiz.h('p', 'q-ask', 'Что на фото?'));
    var ph = Quiz.h('div', 'world-photo-holder');
    card.appendChild(ph);
    if (window.WorldPhoto) window.WorldPhoto.renderPhoto(ph, q.w || q.n);
    var wrap = Quiz.h('div', 'q-options');
    card.appendChild(wrap);
    container.appendChild(card);

    options.forEach(function (opt) {
      var b = Quiz.h('button', 'opt-btn', opt);
      b.type = 'button';
      b.onclick = function () {
        var right = opt === q.n;
        stats.answered += 1;
        if (right) stats.right += 1;
        b.className = 'opt-btn ' + (right ? 'chosen-right' : 'chosen-wrong');
        if (!right) {
          Array.prototype.forEach.call(wrap.children, function (o) {
            if (o.innerHTML === q.n) o.className = 'opt-btn chosen-right';
          });
        }
        Array.prototype.forEach.call(wrap.children, function (o) { o.disabled = true; });
        Quiz[right ? 'ok' : 'fail']();
        App.registerAnswer('rocks', 'pics|' + q.n, right, 'Породы и время', 'Минералы на фото', 10);
        Quiz.feedback(container, right, q.n, q.d);
        Quiz.nextBtn(container, 'Дальше →', function () { render(container); });
      };
      wrap.appendChild(b);
    });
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
