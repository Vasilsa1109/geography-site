/* Модуль «Беларусь»: области, административное деление, соц-экономика, лидеры промышленности,
   места, культура и рекорды каждой области.
   Режимы: Квиз (6 типов вопросов, включая «Места на фото»), Ввод (свободный ответ), Справочник (карточки областей). */
(function () {
  'use strict';

  var MODE = { quiz: 'Квиз', input: 'Ввод', ref: 'Справочник' };
  var KIND = {
    center: 'Областные центры',
    record: 'Рекорды областей',
    place: 'Места и культура',
    placephoto: 'Места на фото',
    leader: 'Лидеры промышленности',
    socio: 'Соц-экономика и деление'
  };

  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function shuffle(a) { return Quiz.shuffle(a); }
  function oblastById(id) {
    return window.BEL_OBLASTS.filter(function (o) { return o.id === id; })[0];
  }
  function norm(s) {
    return (s || '').toLowerCase()
      .replace(/ё/g, 'е')
      .replace(/[’'`´«»".,()\-–—]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function matchesAny(user, values) {
    var u = norm(user);
    if (u.length < 2) return false;
    for (var i = 0; i < values.length; i++) {
      var v = norm(values[i]);
      if (!v) continue;
      if (u === v) return true;
      if (u.length >= 4 && v.indexOf(u) !== -1) return true;
      var words = v.split(' ');
      for (var j = 0; j < words.length; j++) {
        if (words[j].length >= 5 && u.indexOf(words[j]) !== -1) return true;
      }
    }
    return false;
  }

  /* ---------- Генераторы вопросов ---------- */
  function genCenter() {
    var o = pick(window.BEL_OBLASTS.filter(function (x) { return x.name !== 'Минская'; }));
    return {
      kind: 'center', id: o.id,
      text: 'Областной центр <b>' + o.name + '</b> области?',
      answer: o.center,
      fact: o.center + ' — центр ' + o.name + ' области. Крупные города: ' + o.cities.join(', ') + '.',
      options: shuffle(window.BEL_OBLASTS.filter(function (x) { return x.id !== o.id && x.name !== 'Минская'; }))
        .slice(0, 3).map(function (x) { return x.center; })
    };
  }
  function genRecord() {
    var o = pick(window.BEL_OBLASTS.filter(function (x) { return x.records.length; }));
    var r = pick(o.records);
    return {
      kind: 'record', id: o.id,
      text: 'Где это? <b>' + r[0] + '</b>',
      answer: o.name,
      fact: r[1] + ' — это ' + o.name.toLowerCase() + ' область.',
      options: shuffle(window.BEL_OBLASTS.filter(function (x) { return x.id !== o.id; }))
        .slice(0, 3).map(function (x) { return x.name; })
    };
  }
  function genPlace() {
    var o = pick(window.BEL_OBLASTS.filter(function (x) { return x.places.length; }));
    var p = pick(o.places);
    return {
      kind: 'place', id: o.id,
      text: 'В какой области находится <b>' + p[0] + '</b>?',
      answer: o.name,
      fact: p[1] + '.',
      options: shuffle(window.BEL_OBLASTS.filter(function (x) { return x.id !== o.id; }))
        .slice(0, 3).map(function (x) { return x.name; })
    };
  }
  /* Все места всех областей одним списком. */
  function allPlaces() {
    var out = [];
    window.BEL_OBLASTS.forEach(function (o) {
      o.places.forEach(function (p) {
        out.push({ name: p[0], fact: p[1], oblast: o.name });
      });
    });
    return out;
  }
  function genPlacePhoto() {
    var pool = allPlaces();
    var p = pick(pool);
    var others = shuffle(pool.filter(function (x) { return x.name !== p.name; }))
      .slice(0, 3).map(function (x) { return x.name; });
    return {
      kind: 'placephoto', id: p.name,
      photo: p.name,
      text: 'Что показано на фото?',
      answer: p.name,
      fact: p.fact + ' (' + p.oblast.toLowerCase() + ' область).',
      options: others
    };
  }
  function genLeader() {
    var l = pick(window.BEL_LEADERS);
    var others = shuffle(window.BEL_LEADERS.filter(function (x) { return x[1] !== l[1]; }))
      .slice(0, 3).map(function (x) { return x[1]; });
    return {
      kind: 'leader', id: l[1],
      text: 'В каком городе находится <b>' + l[0] + '</b>?',
      answer: l[1],
      fact: l[0] + ' — ' + l[3] + ', город ' + l[1] + ' (' + l[2] + ' область).',
      options: others
    };
  }
  function genSocio() {
    var f = pick(window.BEL_FACTS);
    var others = shuffle(window.BEL_FACTS.filter(function (x) { return x[1] !== f[1]; }))
      .slice(0, 3).map(function (x) { return x[1]; });
    return {
      kind: 'socio', id: String(window.BEL_FACTS.indexOf(f)),
      text: f[0] + '?',
      answer: f[1],
      fact: f[1] + '. ' + f[2],
      options: others
    };
  }
  var GENERATORS = { center: genCenter, record: genRecord, place: genPlace, placephoto: genPlacePhoto, leader: genLeader, socio: genSocio };

  /* ---------- Один вопрос (варианты) ---------- */
  function runOne(container, task, done, review) {
    var qid = 'bel|' + task.kind + '|' + task.id;
    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Беларусь · ' + KIND[task.kind] +
      (review ? ' · повтор' : '') + '</span>'));
    card.appendChild(Quiz.h('p', 'q-ask', task.text));

    if (task.photo) {
      var ph = Quiz.h('div', 'world-photo-holder');
      card.appendChild(ph);
      if (window.WorldPhoto) window.WorldPhoto.renderPhoto(ph, task.photo);
    }

    var wrap = Quiz.h('div', 'q-options');
    var options = shuffle(task.options.concat([task.answer]));
    options.forEach(function (opt) {
      var b = Quiz.h('button', 'opt-btn', opt);
      b.type = 'button';
      b.setAttribute('data-val', opt);
      b.onclick = function () {
        var ok = opt === task.answer;
        b.className += ok ? ' chosen-right' : ' chosen-wrong';
        if (!ok) {
          Array.prototype.forEach.call(wrap.children, function (btn) {
            if (btn.getAttribute('data-val') === task.answer) btn.className += ' chosen-right';
          });
        }
        Array.prototype.forEach.call(wrap.children, function (btn) { btn.disabled = true; });
        Quiz.feedback(container, ok, task.answer, task.fact);
        if (review) { done(ok); return; }
        App.registerAnswer('bel', qid, ok, 'Беларусь', KIND[task.kind], 10);
        Quiz.nextBtn(container, 'Следующий вопрос', function () { done(); });
      };
      wrap.appendChild(b);
    });
    card.appendChild(wrap);
    container.appendChild(card);
  }

  /* ---------- Ввод ответа ---------- */
  function runInput(container, done) {
    var g = pick(['center', 'record', 'place', 'leader']);
    var task = GENERATORS[g]();
    var qid = 'bel|' + task.kind + '|' + task.id;

    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Беларусь · ' + KIND[task.kind] + '</span>'));
    card.appendChild(Quiz.h('p', 'q-ask', task.text + ' '));
    var row = Quiz.h('div', 'answer-row');
    var input = document.createElement('input');
    input.className = 'text-input';
    input.type = 'text';
    input.placeholder = 'Ответ';
    input.autocomplete = 'off';

    row.appendChild(input);
    card.appendChild(row);
    var check = Quiz.h('button', 'primary next-btn', 'Проверить');
    check.type = 'button';
    check.onclick = function () {
      var ok = matchesAny(input.value, [task.answer]);
      input.disabled = true;
      check.disabled = true;
      Quiz.feedback(container, ok, task.answer, task.fact);
      App.registerAnswer('bel', qid, ok, 'Беларусь', KIND[task.kind], 12);
      Quiz.nextBtn(container, 'Следующий вопрос', function () { done(); });
    };
    card.appendChild(check);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') check.click(); });
    container.appendChild(card);
  }

  /* ---------- Справочник ---------- */
  function runRef(container) {
    var holder = Quiz.h('div');
    window.BEL_OBLASTS.forEach(function (o) {
      var card = Quiz.h('div', 'q-card');
      card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">' + o.name + ' область · ' +
        o.area + ' тыс. км² · ' + o.pop + ' млн чел (' + o.share + '%)</span>'));
      card.appendChild(Quiz.h('p', 'q-ask', 'Центр: <b>' + (o.name === 'Минская' ? '— (Минск — отдельная единица)' : o.center) + '</b>. Города: ' + o.cities.join(', ')));
      card.appendChild(Quiz.h('p', '', '<b>Лидеры:</b>'));
      o.industry.forEach(function (ind) {
        card.appendChild(Quiz.h('p', 'muted', ind[0] + ' — ' + ind[1]));
      });
      card.appendChild(Quiz.h('p', '', '<b>Места:</b>'));
      o.places.forEach(function (p) {
        card.appendChild(Quiz.h('p', 'muted', p[0] + ' — ' + p[1]));
      });
      card.appendChild(Quiz.h('p', '', '<b>Культура:</b> <span class="muted">' + o.culture + '</span>'));
      card.appendChild(Quiz.h('p', '', '<b>Рекорды:</b>'));
      o.records.forEach(function (r) {
        card.appendChild(Quiz.h('p', 'muted', r[0] + ' — ' + r[1]));
      });
      holder.appendChild(card);
    });
    container.appendChild(holder);
  }

  /* ---------- Общий вид ---------- */
  var mode = 'quiz';

  function render(container) {
    Quiz.clear(container);
    if (window.MapView) window.MapView.cleanupMaps();

    var intro = Quiz.h('div', 'q-card intro');
    intro.appendChild(Quiz.h('h1', '', 'География Беларуси'));
    intro.appendChild(Quiz.h('p', 'muted',
      'Шесть областей: административное деление, соц-экономика, областные центры, лидеры промышленности ' +
      '(БелАЗ, Беларуськалий, Нафтан, Гомсельмаш, БелАЭС…), места и культура (в том числе по фотографиям), ' +
      'рекорды каждой области.'));
    container.appendChild(intro);

    var tabs = Quiz.h('div', 'q-options');
    Object.keys(MODE).forEach(function (m) {
      var b = Quiz.h('button', 'chip-btn' + (m === mode ? ' active' : ''), MODE[m]);
      b.type = 'button';
      b.onclick = function () { mode = m; render(container); };
      tabs.appendChild(b);
    });
    container.appendChild(tabs);

    var holder = Quiz.h('div');
    container.appendChild(holder);

    if (mode === 'ref') { runRef(holder); return; }

    function next() {
      Quiz.clear(holder);
      if (mode === 'quiz') runOne(holder, GENERATORS[pick(Object.keys(GENERATORS))](), next, false);
      else runInput(holder, next);
    }
    next();
  }

  /* ---------- Повтор из колоды ошибок ---------- */
  function labelOf(qid) {
    var parts = String(qid).split('|');
    if (parts[0] !== 'bel') return qid;
    var kind = KIND[parts[1]] || parts[1];
    var o = oblastById(parts[2]);
    var lead = window.BEL_LEADERS.filter(function (x) { return x[1] === parts[2]; })[0];
    var fact = window.BEL_FACTS[parseInt(parts[2], 10)];
    var place = allPlaces().filter(function (x) { return x.name === parts[2]; })[0];
    var detail = o ? o.name : (lead ? lead[1] : (place ? place.name : (fact ? fact[0] : '')));
    return kind + (detail ? ': ' + detail : '') + ' (Беларусь)';
  }

  function renderReview(container, qid, finish) {
    var parts = String(qid).split('|');
    if (parts[0] !== 'bel' || !KIND[parts[1]]) { App.removeMistake(qid); finish(true); return; }
    var g = GENERATORS[parts[1]];
    var guard = 0;
    var task;
    do { task = g(); guard++; }
    while (guard < 500 && String(task.id) !== parts[2]);
    if (String(task.id) !== parts[2]) { App.removeMistake(qid); finish(true); return; }
    runOne(container, task, function (ok) { finish(ok); }, true);
  }

  window.BelarusView = { render: render, renderReview: renderReview, labelOf: labelOf };
  App.registerView('bel', { render: render });
})();
