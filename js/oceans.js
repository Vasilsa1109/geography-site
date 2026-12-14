/* Модуль «Океаны»: физическая океанология — течения, солёность, зоны дна.
   Режимы: Квиз (варианты), Термины (собери пару), Фото океана (снимки).
   Вопросы не повторяются. */
(function () {
  'use strict';

  var TAB = { quiz: 'Квиз', terms: 'Термины', photo: 'Фото океана' };
  var mode = 'quiz';
  var stats = { answered: 0, right: 0 };

  function DB() { return window.OCEANS_DB || []; }
  function TERMS() { return window.OCEAN_TERMS || []; }
  function byId(o) { return o.id; }

  function render(container) {
    Quiz.clear(container);
    var intro = Quiz.h('div', 'q-card intro');
    intro.appendChild(Quiz.h('h1', '', 'Океаны'));
    intro.appendChild(Quiz.h('p', 'muted',
      'Физическая океанология — обязательная тема олимпиад: тёплые и холодные течения, солёность морей, ' +
      'апвеллинг и Эль-Ниньо, зоны дна, рифы и приливы. Во вкладке «Фото океана» — узнавание ' +
      'океанских объектов по снимкам. Всего ' + DB().length + ' вопросов, ' + TERMS().length +
      ' терминов и ' + PICPOOL().length + ' фото.'));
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

    if (mode === 'quiz') { if (DB().length) runQuestion(container); }
    else if (mode === 'photo') runPhoto(container);
    else runPairs(container);
  }

  /* ---------- Фото океана: узнавание объектов по снимкам ---------- */
  function PICPOOL() {
    return (window.OCEAN_PICS || []).map(function (o) {
      return { id: 'ocp|' + o.n, name: o.n, sub: o.c || '', hint: o.d || '', img: o.img, wiki: o.w || o.n };
    });
  }

  function runPhoto(container) {
    var holder = Quiz.h('div');
    container.appendChild(holder);
    function next() {
      PhotoQuiz.run(holder, {
        items: PICPOOL(),
        deckKey: 'oceans-photo',
        module: 'oceans',
        region: 'Океаны',
        topic: 'Фото океана',
        tag: 'Океаны · фото',
        askHtml: function (t) { return 'Найди фотографию: <b>' + t.name + '</b>'; },
        reverseAsk: 'Какой океанский объект на фото?',
        reverse: Math.random() < 0.45,
        points: 10,
        onDone: function () { render(container); }
      });
    }
    next();
  }

  function runQuestion(container) {
    var q = Quiz.pickFresh('oceans-quiz', DB(), byId);
    if (!q) return;
    var options = q.options.map(function (t, i) { return { t: t, right: i === q.a }; });
    options = Quiz.shuffle(options);

    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Океаны · квиз</span>'));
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
        if (right) stats.right += 1;
        b.className = right ? 'opt-btn chosen-right' : 'opt-btn chosen-wrong';
        if (!right) {
          Array.prototype.forEach.call(wrap.children, function (o) {
            if (o.innerHTML === q.options[q.a]) o.className = 'opt-btn chosen-right';
          });
        }
        Array.prototype.forEach.call(wrap.children, function (o) { o.disabled = true; });
        Quiz[right ? 'ok' : 'fail']();
        App.registerAnswer('oceans', 'oceans|' + q.id, right, 'Океаны', 'Квиз', 10);
        Quiz.feedback(container, right, q.options[q.a], q.e);
        Quiz.nextBtn(container, 'Дальше →', function () { render(container); });
      };
      wrap.appendChild(b);
    });
  }

  function runPairs(container) {
    var chosen = Quiz.pickN(TERMS(), 5);
    var left = Quiz.shuffle(chosen.slice());
    var right = Quiz.shuffle(chosen.slice());
    var pickedLeft = null;
    var solved = 0;

    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Океаны · термины</span>'));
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

  App.registerView('oceans', { render: render });
})();
