/* Модуль «Гидросфера»: реки мира и экспертные задания по физической географии.
   Режимы: Узнай реку (по описанию), Исток → устье (пара), Фото вод (снимки),
   Эксперт (сложные задания). Вопросы не повторяются, пока пул не пройдён (Quiz.pickFresh). */
(function () {
  'use strict';

  var TAB = { fact: 'Узнай реку', pair: 'Исток → устье', photo: 'Фото вод', expert: 'Эксперт' };
  var mode = 'fact';
  var stats = { answered: 0, right: 0 };

  function RIVERS() { return window.HYDRO_RIVERS || []; }
  function HARD() { return window.HYDRO_HARD || []; }
  function byN(o) { return o.n; }
  function byId(o) { return o.id; }

  function render(container) {
    Quiz.clear(container);
    var intro = Quiz.h('div', 'q-card intro');
    intro.appendChild(Quiz.h('h1', '', 'Гидросфера'));
    intro.appendChild(Quiz.h('p', 'muted',
      'Реки мира — классика физической географии: истоки и устья, режим и питание, бассейны. ' +
      'Во вкладке «Фото вод» — узнавание водных объектов по снимкам, а в «Эксперте» — задания ' +
      'уровня олимпиады: конвейер океанских глубин, Эль-Ниньо, Балхаш и Арал. ' +
      'Всего ' + RIVERS().length + ' рек, ' + PICPOOL().length + ' фото-объектов и ' + HARD().length + ' экспертных заданий.'));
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

    if (!RIVERS().length && !HARD().length) return;
    if (mode === 'fact') runFact(container);
    else if (mode === 'pair') runPair(container);
    else if (mode === 'photo') runPhoto(container);
    else runExpert(container);
  }

  /* ---------- Фото вод: узнавание объектов по снимкам ---------- */
  function PICPOOL() {
    return (window.HYDRO_PICS || []).map(function (o) {
      return { id: 'hp|' + o.n, name: o.n, sub: o.c || '', hint: o.d || '', img: o.img, wiki: o.w || o.n };
    });
  }

  function runPhoto(container) {
    var holder = Quiz.h('div');
    container.appendChild(holder);
    function next() {
      PhotoQuiz.run(holder, {
        items: PICPOOL(),
        deckKey: 'hyd-photo',
        module: 'hydro',
        region: 'Гидросфера',
        topic: 'Фото вод',
        tag: 'Гидросфера · фото',
        askHtml: function (t) { return 'Найди фотографию: <b>' + t.name + '</b>'; },
        reverseAsk: 'Какой водный объект на фото?',
        reverse: Math.random() < 0.45,
        points: 10,
        onDone: function () { render(container); }
      });
    }
    next();
  }

  /* ---------- Узнай реку по описанию ---------- */
  function runFact(container) {
    var r = Quiz.pickFresh('hyd-fact', RIVERS(), byN);
    if (!r) return;
    var others = Quiz.shuffle(RIVERS().filter(function (o) { return o.n !== r.n; })).slice(0, 3);
    var options = Quiz.shuffle(others.map(byN).concat([r.n]));

    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Гидросфера · узнай реку</span>'));
    card.appendChild(Quiz.h('p', 'q-ask', 'О какой реке речь?'));
    card.appendChild(Quiz.h('p', 'q-hint muted', r.d));
    var wrap = Quiz.h('div', 'q-options');
    card.appendChild(wrap);
    container.appendChild(card);

    options.forEach(function (opt) {
      var b = Quiz.h('button', 'opt-btn', opt);
      b.type = 'button';
      b.onclick = function () {
        var right = opt === r.n;
        stats.answered += 1;
        if (right) {
          stats.right += 1;
          b.className = 'opt-btn chosen-right';
        } else {
          b.className = 'opt-btn chosen-wrong';
          Array.prototype.forEach.call(wrap.children, function (o) {
            if (o.innerHTML === r.n) o.className = 'opt-btn chosen-right';
          });
        }
        Array.prototype.forEach.call(wrap.children, function (o) { o.disabled = true; });
        App.registerAnswer('hydro', 'hyd|' + r.n, right, 'Гидросфера', 'Реки', 8);
        card.appendChild(Quiz.h('p', 'muted',
          '<b>' + r.n + '</b>: исток — ' + r.src + ', устье — ' + r.mouth + '. ' + r.d));
        Quiz.nextBtn(card, 'Следующая река →', function () { render(container); });
      };
      wrap.appendChild(b);
    });
  }

  /* ---------- Исток → устье ---------- */
  function runPair(container) {
    var r = Quiz.pickFresh('hyd-pair', RIVERS(), byN);
    if (!r) return;
    var others = Quiz.shuffle(RIVERS().filter(function (o) { return o.n !== r.n && o.src !== r.src; })).slice(0, 3);
    while (others.length < 3) others = others.concat(RIVERS());
    others = Quiz.shuffle(others.filter(function (o) { return o.n !== r.n && o.src !== r.src; })).slice(0, 3);
    var options = Quiz.shuffle(others.map(function (o) { return o.src; }).concat([r.src]));

    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Гидросфера · исток и устье</span>'));
    card.appendChild(Quiz.h('p', 'q-ask', 'Где исток и устье реки <b>' + r.n + '</b> (' + r.c + ')?'));
    var wrap = Quiz.h('div', 'q-options');
    card.appendChild(wrap);
    container.appendChild(card);

    options.forEach(function (opt) {
      var b = Quiz.h('button', 'opt-btn', opt);
      b.type = 'button';
      b.onclick = function () {
        var right = opt === r.src;
        stats.answered += 1;
        if (right) {
          stats.right += 1;
          b.className = 'opt-btn chosen-right';
        } else {
          b.className = 'opt-btn chosen-wrong';
          Array.prototype.forEach.call(wrap.children, function (o) {
            if (o.innerHTML === r.src) o.className = 'opt-btn chosen-right';
          });
        }
        Array.prototype.forEach.call(wrap.children, function (o) { o.disabled = true; });
        App.registerAnswer('hydro', 'hydpair|' + r.n, right, 'Гидросфера', 'Исток и устье', 8);
        card.appendChild(Quiz.h('p', 'muted',
          '<b>' + r.n + '</b>: исток — ' + r.src + ', устье — ' + r.mouth + '. ' + r.d));
        Quiz.nextBtn(card, 'Следующая река →', function () { render(container); });
      };
      wrap.appendChild(b);
    });
  }

  /* ---------- Эксперт ---------- */
  function runExpert(container) {
    var q = Quiz.pickFresh('hyd-expert', HARD(), byId);
    if (!q) return;
    var options = q.options.map(function (t, i) { return { t: t, right: i === q.a }; });
    options = Quiz.shuffle(options);

    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Гидросфера · эксперт · олимпиадный уровень</span>'));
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
        App.registerAnswer('hydro', 'hydhard|' + q.id, right, 'Гидросфера', 'Эксперт', 10);
        Quiz.feedback(container, right, q.options[q.a], q.e);
        Quiz.nextBtn(container, 'Следующее задание →', function () { render(container); });
      };
      wrap.appendChild(b);
    });
  }

  App.registerView('hydro', { render: render });
})();
