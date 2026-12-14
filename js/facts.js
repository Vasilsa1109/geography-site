/* Раздел «Факты»: небанальные факты о странах и их городах.
   Две кнопки: «Не знал — изучил» (+XP) и «Уже знал — скипнуть» (без штрафа).
   Отмеченные знакомыми факты уходят из ротации (localStorage). */
(function () {
  'use strict';

  var LS = 'geoTrainer.facts.v1';
  var session = { learned: 0, skipped: 0 };
  var known = [];

  function DB() { return window.FACTS_DB || []; }

  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(LS));
      if (s) { known = s.known || []; session.learned = s.learned || 0; session.skipped = s.skipped || 0; }
    } catch (e) {}
  }

  function save() {
    try { localStorage.setItem(LS, JSON.stringify({ known: known, learned: session.learned, skipped: session.skipped })); } catch (e) {}
  }

  function knownCount() {
    return Math.min(known.length, DB().length);
  }

  function nextIndex() {
    var fresh = [];
    DB().forEach(function (f, i) { if (known.indexOf(i) === -1) fresh.push(i); });
    if (!fresh.length) { known = []; fresh = DB().map(function (_, i) { return i; }); }
    return fresh[Math.floor(Math.random() * fresh.length)];
  }

  function showFact(container) {
    var db = DB();
    if (!db.length) return;
    var idx = nextIndex();
    var item = db[idx];

    Quiz.clear(container);
    if (window.MapView) window.MapView.cleanupMaps();

    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head',
      '<span class="q-tag">Факт · ' + item.c + (item.n ? ' · ' + item.n : '') + '</span>'));

    if (item.n) {
      card.appendChild(Quiz.h('h2', '', item.n));
      card.appendChild(Quiz.h('p', 'muted', 'Город в стране ' + item.c));
    } else {
      card.appendChild(Quiz.h('h2', '', item.c));
    }
    card.appendChild(Quiz.h('p', 'q-ask', item.f));

    var progress = Quiz.h('p', 'q-hint muted',
      'Фактов в базе: ' + db.length + ' · отмечено знакомыми: ' + knownCount() +
      ' · за сессию: изучено ' + session.learned + ', скиппнуто ' + session.skipped);
    card.appendChild(progress);

    var wrap = Quiz.h('div', 'q-options');
    card.appendChild(wrap);

    var learned = Quiz.h('button', 'opt-btn', '🤯 Не знал — изучил ✓');
    learned.type = 'button';
    learned.onclick = function () {
      session.learned += 1;
      if (known.indexOf(idx) === -1) known.push(idx);
      save();
      Quiz.ok();
      App.registerAnswer('facts', 'fx' + idx, true, 'Факты', item.n ? 'Города' : item.c, 5);
      showFact(container);
    };
    wrap.appendChild(learned);

    var skip = Quiz.h('button', 'opt-btn', '🙂 Уже знал — скипнуть');
    skip.type = 'button';
    skip.onclick = function () {
      session.skipped += 1;
      if (known.indexOf(idx) === -1) known.push(idx);
      save();
      showFact(container);
    };
    wrap.appendChild(skip);

    var reset = Quiz.h('button', 'secondary next-btn', 'Сбросить отметки «уже знал»');
    reset.type = 'button';
    reset.onclick = function () {
      known = [];
      save();
      showFact(container);
    };
    card.appendChild(reset);

    container.appendChild(card);
  }

  function render(container) {
    Quiz.clear(container);
    if (window.MapView) window.MapView.cleanupMaps();
    load();

    var db = DB();
    var intro = Quiz.h('div', 'q-card intro');
    intro.appendChild(Quiz.h('h1', '', 'Факты'));
    intro.appendChild(Quiz.h('p', 'muted',
      'Небанальные факты о каждой стране мира и их городах — то, что удивит даже на олимпиаде: ' + db.length + ' карточек. ' +
      'Прочитал, не знал раньше — жми «изучил» (плюс опыт), уже был в курсе — скипай без штрафа. ' +
      'Знакомые карточки уходят из ротации, пока не пройдут весь запас.'));
    container.appendChild(intro);

    showFact(container);
  }

  App.registerView('facts', { render: render });
})();
