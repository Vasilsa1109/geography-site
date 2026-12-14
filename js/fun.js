/* Раздел «Приколы»: география в играх и кино, мемы «правда или бред»,
   рекорды и курьёзы. Квиз с разбором; ошибки уходят в колоду «Ошибки». */
(function () {
  'use strict';

  var LS = 'geoTrainer.fun.v1';
  var seen = {};

  function DB() { return window.FUN_DB || {}; }
  function KINDS() { return window.FUN_KINDS || []; }
  function poolOf(kind) {
    if (kind === 'photo') return photoPool();
    return (DB()[kind] || []);
  }
  function photoPool() {
    var names = window.FUN_PHOTOS || {};
    var out = [];
    Object.keys(DB()).forEach(function (kind) {
      (DB()[kind] || []).forEach(function (x) {
        if (x.img && names[x.img]) {
          out.push({ id: x.id, kind: kind, name: names[x.img], img: x.img, f: x.f, sub: kindOf(kind).topic });
        }
      });
    });
    return out;
  }
  function photoItem(id) {
    return photoPool().filter(function (x) { return x.id === id; })[0];
  }
  function kindOf(id) {
    return KINDS().filter(function (k) { return k.id === id; })[0] || { id: id, label: id, topic: 'Приколы' };
  }
  function itemOf(kind, id) {
    return poolOf(kind).filter(function (x) { return x.id === id; })[0];
  }

  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(LS));
      if (s && s.seen) seen = s.seen;
    } catch (e) {}
  }
  function save() {
    try { localStorage.setItem(LS, JSON.stringify({ seen: seen })); } catch (e) {}
  }
  function seenList(kind) { return seen[kind] || []; }
  function markSeen(kind, id) {
    if (!seen[kind]) seen[kind] = [];
    if (seen[kind].indexOf(id) === -1) { seen[kind].push(id); save(); }
  }
  function nextItem(kind) {
    var pool = poolOf(kind);
    if (!pool.length) return null;
    var fresh = pool.filter(function (x) { return seenList(kind).indexOf(x.id) === -1; });
    if (!fresh.length) { seen[kind] = []; save(); fresh = pool; }
    return fresh[Math.floor(Math.random() * fresh.length)];
  }

  function isTruth(kind) { return kind === 'truth'; }
  function titleOf(kind, item) {
    return isTruth(kind) ? (item.a ? 'ПРАВДА ✅' : 'БРЕД ❌') : item.a;
  }
  function optionsFor(kind, item) {
    if (isTruth(kind)) return Quiz.shuffle(['ПРАВДА ✅', 'БРЕД ❌']);
    return Quiz.shuffle([item.a].concat(item.w));
  }

  function imgHtml(kind, item) {
    if (!item.img || !window.IMG[item.img]) return '';
    return '<a href="' + window.IMG[item.img] + '" target="_blank" rel="noopener" title="Открыть изображение крупно (в новой вкладке)">' +
      '<img class="q-img" alt="Иллюстрация к вопросу" loading="lazy" decoding="async" src="' + window.IMG[item.img] + '"></a>';
  }

  function buildQuestion(container, kind, item, onDone, opts) {
    opts = opts || {};
    Quiz.clear(container);
    if (window.MapView) window.MapView.cleanupMaps();

    var k = kindOf(kind);
    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Приколы · ' + k.label + '</span>'));
    var pic = Quiz.h('div', 'q-img-wrap');
    pic.innerHTML = imgHtml(kind, item);
    card.appendChild(pic);
    card.appendChild(Quiz.h('div', 'q-ask', isTruth(kind) ? 'Проверь на правду: ' + item.s : item.q));
    card.appendChild(Quiz.h('div', 'q-hint muted', isTruth(kind) ? 'Это реально существует — или мы всё выдумали?' : 'Выбери вариант и получи разбор:'));

    var wrap = Quiz.h('div', 'q-options');
    var done = false;
    var title = titleOf(kind, item);

    optionsFor(kind, item).forEach(function (opt) {
      var b = Quiz.h('button', 'opt-btn', opt);
      b.type = 'button';
      b.onclick = function () {
        if (done) return;
        done = true;
        var ok = opt === title;
        Array.prototype.forEach.call(wrap.children, function (btn) {
          btn.disabled = true;
          if (btn.textContent === title) btn.className += ' chosen-right';
          else if (btn === b && !ok) btn.className += ' chosen-wrong';
        });
        Quiz[ok ? 'ok' : 'fail']();
        Quiz.feedback(container, ok, title, '<p>' + item.f + '</p>');
        if (!opts.review) {
          App.registerAnswer('fun', kind + '|' + item.id, ok, 'Приколы', k.topic, ok ? 5 : 3);
          if (ok) markSeen(kind, item.id);
        }
        onDone(ok);
      };
      wrap.appendChild(b);
    });

    card.appendChild(wrap);
    if (!opts.review) {
      card.appendChild(Quiz.h('p', 'q-hint muted',
        'Пройдено в этой вкладке: ' + seenList(kind).length + ' из ' + poolOf(kind).length));
    }
    container.appendChild(card);
  }

  function startQuiz(container, kind) {
    if (kind === 'photo') return startPhoto(container);
    var item = nextItem(kind);
    if (!item) return;
    buildQuestion(container, kind, item, function () {
      Quiz.nextBtn(container, 'Дальше →', function () { startQuiz(container, kind); });
    });
  }

  function startPhoto(container) {
    Quiz.clear(container);
    var holder = Quiz.h('div');
    container.appendChild(holder);
    function next() {
      PhotoQuiz.run(holder, {
        items: poolOf('photo'),
        deckKey: 'photo',
        module: 'fun',
        region: 'Приколы',
        topic: 'Фото',
        tag: 'Приколы · угадай по фото',
        askHtml: function (t) { return 'Найди фотографию: <b>' + t.name + '</b>'; },
        reverseAsk: 'Что на фотографии?',
        reverse: Math.random() < 0.6,
        points: 10,
        onDone: next
      });
    }
    next();
  }

  function buildPhotoReview(container, item, onDone) {
    Quiz.clear(container);
    if (window.MapView) window.MapView.cleanupMaps();
    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Приколы · угадай по фото</span>'));
    var hero = Quiz.h('div', 'world-photo-holder');
    card.appendChild(hero);
    PhotoQuiz.photoInto(hero, item);
    card.appendChild(Quiz.h('div', 'q-ask', 'Что на фотографии?'));
    var wrap = Quiz.h('div', 'q-options');
    var done = false;
    Quiz.shuffle(poolOf('photo').filter(function (o) { return o.id !== item.id; }).slice(0, 3)
      .concat([item])).forEach(function (o) {
      var b = Quiz.h('button', 'opt-btn', o.name);
      b.type = 'button';
      b.onclick = function () {
        if (done) return;
        done = true;
        var ok = o.id === item.id;
        Array.prototype.forEach.call(wrap.children, function (x) {
          x.disabled = true;
          if (x.textContent === item.name) x.className += ' chosen-right';
          else if (x === b && !ok) x.className += ' chosen-wrong';
        });
        Quiz[ok ? 'ok' : 'fail']();
        Quiz.feedback(container, ok, item.name, '<p><b>' + item.name + '</b>. ' + item.f + '</p>');
        onDone(ok);
      };
      wrap.appendChild(b);
    });
    card.appendChild(wrap);
    container.appendChild(card);
  }

  function renderReference(container, kind) {
    Quiz.clear(container);
    var k = kindOf(kind);
    var intro = Quiz.h('div', 'q-card intro');
    intro.appendChild(Quiz.h('h2', '', k.label + ' — все приколы подряд'));
    container.appendChild(intro);

    poolOf(kind).forEach(function (item) {
      var card = Quiz.h('div', 'q-card');
      var head = Quiz.h('div', 'q-head', '<span class="q-tag">' + (
        kind === 'photo' ? item.name :
        (isTruth(kind) ? (item.a ? 'ПРАВДА ✅' : 'БРЕД ❌') : item.a)) + '</span>');
      card.appendChild(head);
      if (kind === 'photo') {
        var hero = Quiz.h('div', 'world-photo-holder');
        card.appendChild(hero);
        PhotoQuiz.photoInto(hero, item);
        card.appendChild(Quiz.h('p', 'q-ask', item.name));
        card.appendChild(Quiz.h('p', 'muted', item.f));
        container.appendChild(card);
        return;
      }
      var pic = Quiz.h('div', 'q-img-wrap');
      pic.innerHTML = imgHtml(kind, item);
      card.appendChild(pic);
      card.appendChild(Quiz.h('p', 'q-ask', isTruth(kind) ? item.s : item.q));
      card.appendChild(Quiz.h('p', 'muted', item.f));
      container.appendChild(card);
    });
  }

  function render(container) {
    Quiz.clear(container);
    if (window.MapView) window.MapView.cleanupMaps();
    load();
    var current = render.currentTab || 'games';
    var currentMode = render.currentMode || 'quiz';

    var intro = Quiz.h('div', 'q-card intro');
    intro.appendChild(Quiz.h('h1', '', 'Приколы'));
    var total = 0, all = 0;
    KINDS().forEach(function (k) {
      all += poolOf(k.id).length;
      total += Math.min(seenList(k.id).length, poolOf(k.id).length);
    });
    intro.appendChild(Quiz.h('p', 'muted',
      'География, спрятанная в играх и кино, мемы «правда или бред» и рекорды-курьёзы: ' + all + ' заданий. ' +
      'Пройдено: ' + total + '. Ошибка уходит в колоду «Ошибки» — оттуда прикол вернётся, пока не выучишь.'));
    container.appendChild(intro);

    var tabs = Quiz.h('div', 'q-card');
    var tabRow = Quiz.h('div', 'q-options');
    KINDS().forEach(function (k) {
      var b = Quiz.h('button', 'opt-btn' + (k.id === current ? ' chosen-right' : ''), k.label);
      b.type = 'button';
      b.onclick = function () {
        render.currentTab = k.id;
        render.currentMode = 'quiz';
        render(container);
      };
      tabRow.appendChild(b);
    });
    tabs.appendChild(tabRow);

    var modeRow = Quiz.h('div', 'q-options');
    var qz = Quiz.h('button', 'secondary next-btn' + (currentMode === 'quiz' ? ' chosen-right' : ''), '🎯 Квиз');
    var ref = Quiz.h('button', 'secondary next-btn' + (currentMode === 'ref' ? ' chosen-right' : ''), '📖 Все приколы');
    qz.type = ref.type = 'button';
    qz.onclick = function () { render.currentMode = 'quiz'; render(container); };
    ref.onclick = function () { render.currentMode = 'ref'; render(container); };
    modeRow.appendChild(qz);
    modeRow.appendChild(ref);
    tabs.appendChild(modeRow);
    container.appendChild(tabs);

    var body = Quiz.h('div', '');
    container.appendChild(body);
    if (currentMode === 'ref') renderReference(body, current);
    else startQuiz(body, current);
  }

  function renderReview(container, qid, finish) {
    var parts = (qid || '').split('|');
    if (parts[0] === 'photo') {
      var pi = photoItem(parts[1]);
      if (!pi) { App.removeMistake(qid); finish(undefined); return; }
      return buildPhotoReview(container, pi, finish);
    }
    var item = itemOf(parts[0], parts[1]);
    if (!item) { App.removeMistake(qid); finish(undefined); return; }
    buildQuestion(container, parts[0], item, finish, { review: true });
  }

  function labelOf(qid) {
    var parts = (qid || '').split('|');
    if (parts[0] === 'photo') {
      var pi = photoItem(parts[1]);
      return pi ? pi.name : qid;
    }
    var item = itemOf(parts[0], parts[1]);
    if (!item) return qid;
    return isTruth(parts[0]) ? item.s : item.q;
  }

  window.FunView = { render: render, renderReview: renderReview, labelOf: labelOf };
  App.registerView('fun', { render: render });
})();
