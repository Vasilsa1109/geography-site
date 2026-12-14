/* Раздел «Люди»: квизы и справочники по путешественникам, профессиям,
   современникам, национальным школам географии и Беларуси.
   Неверные ответы попадают в колоду «Работа над ошибками». */
(function () {
  'use strict';

  var LS = 'geoTrainer.people.v1';
  var seen = {};

  function DB() { return window.PEOPLE_DB || {}; }
  function KINDS() { return window.PEOPLE_KINDS || []; }
  function poolOf(kind) { return DB()[kind] || []; }
  function kindOf(id) {
    return KINDS().filter(function (k) { return k.id === id; })[0] || { id: id, label: id, topic: 'Люди' };
  }
  function itemOf(kind, id) {
    return poolOf(kind).filter(function (x) { return x.id === id; })[0];
  }

  function photoPool() {
    var out = [];
    DB().tr.forEach(function (x) {
      out.push({ id: x.id, name: x.n, sub: x.era, hint: x.f, wiki: x.n });
    });
    DB().md.forEach(function (x) {
      out.push({ id: x.id, name: x.n, sub: '', hint: x.f, wiki: x.n });
    });
    return out;
  }
  function photoItem(id) {
    return photoPool().filter(function (x) { return x.id === id; })[0];
  }

  function buildPhotoQuestion(container, item, onDone, opts) {
    opts = opts || {};
    Quiz.clear(container);
    if (window.MapView) window.MapView.cleanupMaps();
    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Люди · кто на фото</span>'));
    var hero = Quiz.h('div', 'world-photo-holder');
    card.appendChild(hero);
    PhotoQuiz.photoInto(hero, item);
    card.appendChild(Quiz.h('div', 'q-ask', 'Кто этот путешественник или географ?'));
    var wrap = Quiz.h('div', 'q-options');
    var done = false;
    Quiz.shuffle(photoPool().filter(function (o) { return o.id !== item.id; }).slice(0, 3)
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
        Quiz.feedback(container, ok, item.name, (item.sub ? '<p><b>' + item.sub + '</b></p>' : '') + '<p>' + item.hint + '</p>');
        if (!opts.review) {
          App.registerAnswer('people', 'photo|' + item.id, ok, 'Люди', 'Кто на фото', ok ? 5 : 3);
          if (ok) markSeen('photo', item.id);
        }
        onDone(ok);
      };
      wrap.appendChild(b);
    });
    card.appendChild(wrap);
    container.appendChild(card);
  }

  function startPhoto(container) {
    Quiz.clear(container);
    var holder = Quiz.h('div');
    container.appendChild(holder);
    function next() {
      PhotoQuiz.run(holder, {
        items: photoPool(),
        deckKey: 'photo',
        module: 'people',
        region: 'Люди',
        topic: 'Кто на фото',
        tag: 'Люди · кто на фото',
        askHtml: function (t) { return 'Найди портрет: <b>' + t.name + '</b>'; },
        reverseAsk: 'Кто этот путешественник или географ?',
        reverse: Math.random() < 0.6,
        points: 10,
        onDone: next
      });
    }
    next();
  }
  function titleOf(kind, item) { return kind === 'sc' ? item.c : item.n; }
  function askOf(kind) {
    if (kind === 'pr') return 'Какая профессия географии это делает?';
    if (kind === 'sc') return 'О какой стране речь?';
    return 'Кто это?';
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
  function optionsFor(kind, item) {
    var pool = poolOf(kind).filter(function (x) { return x !== item; });
    var distractors = Quiz.shuffle(pool).slice(0, 3).map(function (x) { return titleOf(kind, x); });
    return Quiz.shuffle(distractors.concat([titleOf(kind, item)]));
  }
  function promptOf(kind, item) {
    if (kind === 'tr') return '<b>' + item.era + '</b>. ' + item.d;
    if (kind === 'sc') return item.who + '<br><br><b>Сегодня:</b> ' + item.now;
    return item.d;
  }
  function explainOf(kind, item) {
    if (kind === 'sc') return '<p><b>' + item.c + ':</b> ' + item.who + '</p><p><b>Сегодня:</b> ' + item.now + '</p><p>' + item.f + '</p>';
    return '<p>' + item.f + '</p>';
  }

  function buildQuestion(container, kind, item, onDone, opts) {
    opts = opts || {};
    Quiz.clear(container);
    if (window.MapView) window.MapView.cleanupMaps();

    var k = kindOf(kind);
    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Люди · ' + k.label + '</span>'));
    card.appendChild(Quiz.h('div', 'q-ask', promptOf(kind, item)));
    card.appendChild(Quiz.h('div', 'q-hint muted', askOf(kind)));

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
        Quiz.feedback(container, ok, title, explainOf(kind, item));
        if (!opts.review) {
          App.registerAnswer('people', kind + '|' + item.id, ok, 'Люди', k.topic, ok ? 5 : 3);
          if (ok) markSeen(kind, item.id);
        }
        onDone(ok);
      };
      wrap.appendChild(b);
    });

    card.appendChild(wrap);
    if (!opts.review) {
      var meta = Quiz.h('p', 'q-hint muted', 'Изучено в этой вкладке: ' + seenList(kind).length + ' из ' + poolOf(kind).length);
      card.appendChild(meta);
    }
    container.appendChild(card);
  }

  function startQuiz(container, kind) {
    var item = nextItem(kind);
    if (!item) return;
    buildQuestion(container, kind, item, function () {
      Quiz.nextBtn(container, 'Дальше →', function () { startQuiz(container, kind); });
    });
  }

  function renderReference(container, kind) {
    Quiz.clear(container);
    var k = kindOf(kind);
    var intro = Quiz.h('div', 'q-card intro');
    intro.appendChild(Quiz.h('h2', '', (kind === 'photo' ? 'Кто на фото' : k.label) + ' — справочник'));
    intro.appendChild(Quiz.h('p', 'muted', 'Все карточки вкладки: читайте подряд, отмеченное изученным считается в квизе.'));
    container.appendChild(intro);

    var pool = kind === 'photo' ? photoPool() : poolOf(kind);
    pool.forEach(function (item) {
      var card = Quiz.h('div', 'q-card');
      var name = kind === 'photo' ? item.name : titleOf(kind, item);
      card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">' + name + '</span>'));
      if (kind === 'photo') {
        var hero = Quiz.h('div', 'world-photo-holder');
        card.appendChild(hero);
        PhotoQuiz.photoInto(hero, item);
        card.appendChild(Quiz.h('p', 'muted', (item.sub ? '<b>' + item.sub + '</b>. ' : '') + item.hint));
        container.appendChild(card);
        return;
      }
      card.appendChild(Quiz.h('p', 'q-ask', promptOf(kind, item)));
      card.appendChild(Quiz.h('p', 'muted', item.f));
      container.appendChild(card);
    });
  }

  function render(container) {
    Quiz.clear(container);
    if (window.MapView) window.MapView.cleanupMaps();
    load();
    var current = render.currentTab || 'tr';
    var currentMode = render.currentMode || 'quiz';

    var intro = Quiz.h('div', 'q-card intro');
    intro.appendChild(Quiz.h('h1', '', 'Люди географии'));
    var total = 0, all = 0;
    KINDS().forEach(function (k) {
      all += poolOf(k.id).length;
      total += Math.min(seenList(k.id).length, poolOf(k.id).length);
    });
    intro.appendChild(Quiz.h('p', 'muted',
      'Путешественники и географы — от Марко Поло до Фёдора Конюхова, профессии, современные лидеры, ' +
      'национальные школы и белорусский след в науке: ' + all + ' карточек. Изучено: ' + total + '. ' +
      'Ошибка отправляет карточку в колоду «Ошибки» — там она будет повторяться, пока не выучится.'));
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

    var photoBtn = Quiz.h('button', 'opt-btn' + (current === 'photo' ? ' chosen-right' : ''), '🖼️ Кто на фото');
    photoBtn.type = 'button';
    photoBtn.onclick = function () {
      render.currentTab = 'photo';
      render.currentMode = 'quiz';
      render(container);
    };
    tabRow.appendChild(photoBtn);

    var modeRow = Quiz.h('div', 'q-options');
    var qz = Quiz.h('button', 'secondary next-btn' + (currentMode === 'quiz' ? ' chosen-right' : ''), '🎯 Квиз');
    var ref = Quiz.h('button', 'secondary next-btn' + (currentMode === 'ref' ? ' chosen-right' : ''), '📖 Справочник');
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
    else if (current === 'photo') startPhoto(body);
    else startQuiz(body, current);
  }

  function renderReview(container, qid, finish) {
    var parts = (qid || '').split('|');
    if (parts[0] === 'photo') {
      var pi = photoItem(parts[1]);
      if (!pi) { App.removeMistake(qid); finish(undefined); return; }
      return buildPhotoQuestion(container, pi, finish, { review: true });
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
    return item ? titleOf(parts[0], item) : qid;
  }

  window.PeopleView = { render: render, renderReview: renderReview, labelOf: labelOf };
  App.registerView('people', { render: render });
})();
