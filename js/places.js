/* Модуль «Города и места»: столицы всех 195 стран и достопримечательности с фото и вау-фактами.
   Режимы: Столицы (варианты + ввод), Места (фото → страна, страна → место, место → город, что на фото), Справочник. */
(function () {
  'use strict';

  var MODE = { cap: 'Столицы', lm: 'Места', ref: 'Справочник' };

  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function shuffle(a) { return Quiz.shuffle(a); }
  function flag(x) { return window.WorldPhoto.flagImg(x, 'w40'); }
  function flagByCountry(c) {
    var x = window.WORLD_BY_NAME[c.toLowerCase()];
    return x ? flag(x) : '';
  }
  function norm(s) {
    return (s || '').toLowerCase()
      .replace(/ё/g, 'е')
      .replace(/[’'`´«»".,()\-–—]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function isRight(user, value) {
    var u = norm(user), v = norm(value);
    if (u.length < 2 || !v) return false;
    if (u === v) return true;
    if (u.length >= 4 && v.indexOf(u) !== -1) return true;
    var words = v.split(' ');
    for (var i = 0; i < words.length; i++) {
      if (words[i].length >= 5 && u.indexOf(words[i]) !== -1) return true;
    }
    return false;
  }

  function capNote(cap) {
    return cap.note ? ' <span class="muted">(' + cap.note + ')</span>' : '';
  }

  /* ---------- Столицы: варианты ---------- */
  function runCapChoice(container, done) {
    var cap = Quiz.pickFresh('places-cap', window.CAPITALS, function (o) { return o.c; });
    var rev = Math.random() < 0.4;
    var qid = 'cap|' + cap.c;
    var others = shuffle(window.CAPITALS.filter(function (o) { return o.c !== cap.c; })).slice(0, 3);
    var options = shuffle(others.map(function (o) { return rev ? o.c : o.cap; }).concat([rev ? cap.c : cap.cap]));
    var correct = rev ? cap.c : cap.cap;

    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Города · столицы</span>'));
    var photoHolder = Quiz.h('div', 'world-photo-holder');
    if (rev) {
      card.appendChild(Quiz.h('p', 'q-ask', 'Столица какой страны — <b>' + cap.cap + '</b>?'));
      window.WorldPhoto.renderPhoto(photoHolder, cap.cap);
      card.appendChild(photoHolder);
    } else {
      card.appendChild(Quiz.h('p', 'q-ask', flagByCountry(cap.c) + ' Столица страны <b>' + cap.c + '</b>?'));
    }

    var wrap = Quiz.h('div', 'q-options');
    options.forEach(function (opt) {
      var b = Quiz.h('button', 'opt-btn', opt);
      b.type = 'button';
      b.setAttribute('data-val', opt);
      b.onclick = function () {
        var ok = opt === correct;
        b.className += ok ? ' chosen-right' : ' chosen-wrong';
        if (!ok) {
          Array.prototype.forEach.call(wrap.children, function (btn) {
            if (btn.getAttribute('data-val') === correct) btn.className += ' chosen-right';
          });
        }
        Array.prototype.forEach.call(wrap.children, function (btn) { btn.disabled = true; });
        Quiz.feedback(container, ok, cap.cap + ' — ' + cap.c,
          flagByCountry(cap.c) + ' ' + cap.c + ' — столица <b>' + cap.cap + '</b>' + capNote(cap));
        App.registerAnswer('places', qid, ok, 'Города', 'Столицы', 10);
        Quiz.nextBtn(container, 'Следующий вопрос', function () { done(); });
      };
      wrap.appendChild(b);
    });
    card.appendChild(wrap);
    container.appendChild(card);
  }

  /* ---------- Столицы: ввод ---------- */
  function runCapInput(container, done) {
    var cap = pick(window.CAPITALS);
    var rev = Math.random() < 0.45;
    var qid = 'cap|' + cap.c;
    var answer = rev ? cap.c : cap.cap;

    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Города · столицы · ввод</span>'));
    var photoHolder = Quiz.h('div', 'world-photo-holder');
    if (rev) {
      card.appendChild(Quiz.h('p', 'q-ask', 'Столица какой страны — <b>' + cap.cap + '</b>? Впиши страну.'));
      window.WorldPhoto.renderPhoto(photoHolder, cap.cap);
      card.appendChild(photoHolder);
    } else {
      card.appendChild(Quiz.h('p', 'q-ask', flagByCountry(cap.c) + ' Впиши столицу страны <b>' + cap.c + '</b>.'));
    }
    var input = document.createElement('input');
    input.className = 'text-input';
    input.type = 'text';
    input.placeholder = rev ? 'Страна' : 'Столица';
    input.autocomplete = 'off';
    card.appendChild(input);
    var check = Quiz.h('button', 'primary next-btn', 'Проверить');
    check.type = 'button';
    check.onclick = function () {
      var ok = isRight(input.value, answer);
      Quiz.feedback(container, ok, cap.cap + ' — ' + cap.c,
        flagByCountry(cap.c) + ' ' + cap.c + ' — столица <b>' + cap.cap + '</b>' + capNote(cap));
      input.disabled = true;
      App.registerAnswer('places', qid, ok, 'Города', 'Столицы', 12);
      Quiz.nextBtn(container, 'Следующий вопрос', function () { done(); });
    };
    card.appendChild(check);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') check.click(); });
    container.appendChild(card);
    input.focus();
  }

  /* ---------- Места: фото → страна, страна → место, место → город, что на фото ---------- */
  function runLandmark(container, done) {
    var lm = pick(window.LANDMARKS);
    var kind = pick(['country', 'place', 'city', 'photo']);
    var qid = (kind === 'country' ? 'lm|' : kind === 'city' ? 'lmg|' : kind === 'photo' ? 'lmp|' : 'lmc|') + lm.n;
    var others, options, correct, ask;

    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Города · достопримечательности</span>'));
    var photoHolder = Quiz.h('div', 'world-photo-holder');

    if (kind === 'photo') {
      others = shuffle(window.LANDMARKS.filter(function (o) { return o.n !== lm.n; })).slice(0, 3);
      options = shuffle(others.map(function (o) { return o.n; }).concat([lm.n]));
      correct = lm.n;
      ask = 'Что на фото?';
      window.WorldPhoto.renderPhoto(photoHolder, lm.n);
      card.appendChild(photoHolder);
    } else if (kind === 'country') {
      others = shuffle(window.WORLD.filter(function (o) { return o.c !== lm.c; })).slice(0, 3);
      options = shuffle(others.map(function (o) { return o.c; }).concat([lm.c]));
      correct = lm.c;
      ask = 'Какая страна?';
      window.WorldPhoto.renderPhoto(photoHolder, lm.n);
      card.appendChild(photoHolder);
    } else if (kind === 'city') {
      var cityPool = window.LANDMARKS.filter(function (o) { return o.n !== lm.n && o.city !== lm.city; });
      var sameCountry = cityPool.filter(function (o) { return o.c === lm.c; });
      var seen = {};
      others = shuffle(sameCountry.length >= 3 ? sameCountry : cityPool).filter(function (o) {
        if (seen[o.city]) return false;
        seen[o.city] = true;
        return true;
      }).slice(0, 3);
      options = shuffle(others.map(function (o) { return o.city; }).concat([lm.city]));
      correct = lm.city;
      ask = flagByCountry(lm.c) + ' В каком городе или регионе находится <b>' + lm.n + '</b>?';
      window.WorldPhoto.renderPhoto(photoHolder, lm.n);
      card.appendChild(photoHolder);
    } else {
      others = shuffle(window.LANDMARKS.filter(function (o) { return o.n !== lm.n && o.c !== lm.c; })).slice(0, 3);
      options = shuffle(others.map(function (o) { return o.n; }).concat([lm.n]));
      correct = lm.n;
      ask = flagByCountry(lm.c) + ' Какая достопримечательность находится в <b>' + lm.c + '</b>?';
    }
    card.appendChild(Quiz.h('p', 'q-ask', ask));

    var wrap = Quiz.h('div', 'q-options');
    options.forEach(function (opt) {
      var b = Quiz.h('button', 'opt-btn', opt);
      b.type = 'button';
      b.setAttribute('data-val', opt);
      b.onclick = function () {
        var ok = opt === correct;
        b.className += ok ? ' chosen-right' : ' chosen-wrong';
        if (!ok) {
          Array.prototype.forEach.call(wrap.children, function (btn) {
            if (btn.getAttribute('data-val') === correct) btn.className += ' chosen-right';
          });
        }
        Array.prototype.forEach.call(wrap.children, function (btn) { btn.disabled = true; });
        Quiz.feedback(container, ok, lm.n + ' — ' + lm.c,
          flagByCountry(lm.c) + ' <b>' + lm.n + '</b> · ' + lm.city + ', ' + lm.c + '<br>' + lm.fact);
        App.registerAnswer('places', qid, ok, 'Места', 'Достопримечательности', 10);
        Quiz.nextBtn(container, 'Следующее место', function () { done(); });
      };
      wrap.appendChild(b);
    });
    card.appendChild(wrap);
    container.appendChild(card);
  }

  /* ---------- Справочник: столицы + места с поиском ---------- */
  function runRef(container) {
    var search = document.createElement('input');
    search.className = 'text-input';
    search.type = 'text';
    search.placeholder = 'Поиск: страна, столица или достопримечательность';
    search.autocomplete = 'off';
    container.appendChild(search);

    var capList = Quiz.h('div', 'q-card theory-list');
    var lmList = Quiz.h('div', 'q-card theory-list places-grid');
    container.appendChild(capList);
    container.appendChild(lmList);

    function draw() {
      var q = norm(search.value);
      capList.innerHTML = '';
      window.CAPITALS.forEach(function (cap) {
        if (q && norm(cap.c + ' ' + cap.cap + ' ' + cap.note).indexOf(q) === -1) return;
        var row = Quiz.h('div', 'deck-row world-row');
        row.innerHTML = flagByCountry(cap.c) + ' <b>' + cap.c + '</b><span class="muted">' +
          cap.cap + capNote(cap) + '</span>';
        capList.appendChild(row);
      });
      lmList.innerHTML = '';
      window.LANDMARKS.forEach(function (lm) {
        if (q && norm(lm.n + ' ' + lm.c + ' ' + lm.city + ' ' + lm.fact).indexOf(q) === -1) return;
        var card = Quiz.h('div', 'place-card');
        card.appendChild(Quiz.h('div', '', lm.n));
        var ph = Quiz.h('div', 'world-photo-holder');
        card.appendChild(ph);
        card.appendChild(Quiz.h('span', 'muted', lm.city + ', ' + lm.c));
        card.appendChild(Quiz.h('span', 'place-fact', lm.fact));
        window.WorldPhoto.renderPhoto(ph, lm.n);
        lmList.appendChild(card);
      });
      if (!capList.children.length && !lmList.children.length) {
        capList.appendChild(Quiz.h('div', 'muted', 'Ничего не найдено.'));
      }
    }
    search.addEventListener('input', draw);
    draw();
  }

  /* ---------- Общий вид ---------- */
  var mode = 'cap';
  var capFormat = 'choice';

  function render(container) {
    Quiz.clear(container);
    if (window.MapView) window.MapView.cleanupMaps();

    var intro = Quiz.h('div', 'q-card intro');
    intro.appendChild(Quiz.h('h1', '', 'Города и места'));
    intro.appendChild(Quiz.h('p', 'muted',
      'Столицы всех ' + window.CAPITALS.length + ' стран и ' + window.LANDMARKS.length +
      ' достопримечательностей с фотографиями и фактами. Отвечайте вариантами или вписывайте ответ.'));
    container.appendChild(intro);

    var tabs = Quiz.h('div', 'q-options');
    Object.keys(MODE).forEach(function (key) {
      var b = Quiz.h('button', 'chip-btn' + (key === mode ? ' active' : ''), MODE[key]);
      b.type = 'button';
      b.onclick = function () { mode = key; render(container); };
      tabs.appendChild(b);
    });
    container.appendChild(tabs);

    if (mode === 'cap') {
      var fmtRow = Quiz.h('div', 'q-options');
      [['choice', 'Варианты'], ['input', 'Ввод']].forEach(function (f) {
        var b = Quiz.h('button', 'chip-btn' + (f[0] === capFormat ? ' active' : ''), f[1]);
        b.type = 'button';
        b.onclick = function () { capFormat = f[0]; render(container); };
        fmtRow.appendChild(b);
      });
      container.appendChild(fmtRow);
    }

    var holder = Quiz.h('div');
    container.appendChild(holder);
    function next() {
      Quiz.clear(holder);
      if (mode === 'cap') {
        if (capFormat === 'input') runCapInput(holder, next);
        else runCapChoice(holder, next);
      } else if (mode === 'lm') {
        runLandmark(holder, next);
      } else {
        runRef(holder);
      }
    }
    next();
  }

  /* ---------- Повтор из колоды ошибок ---------- */
  function labelOf(qid) {
    var parts = (qid || '').split('|');
    if (parts.length !== 2) return qid;
    if (parts[0] === 'cap') {
      var cap = window.CAPITALS.filter(function (o) { return o.c === parts[1]; })[0];
      return cap ? 'Столица ' + cap.c + ': ' + cap.cap : qid;
    }
    var lm = window.LANDMARKS.filter(function (o) { return o.n === parts[1]; })[0];
    if (!lm) return qid;
    if (parts[0] === 'lmg') return 'Где находится ' + lm.n + '? (город)';
    if (parts[0] === 'lmp') return 'Что на фото? (' + lm.n + ')';
    return parts[0] === 'lmc' ? 'Где находится ' + lm.n + '?' : lm.n + ' — ' + lm.c;
  }

  function renderReview(container, qid, finish) {
    var parts = (qid || '').split('|');
    if (parts[0] === 'cap') {
      var cap = window.CAPITALS.filter(function (o) { return o.c === parts[1]; })[0];
      if (!cap) { App.removeMistake(qid); finish(true); return; }
      var others = shuffle(window.CAPITALS.filter(function (o) { return o.c !== cap.c; })).slice(0, 3);
      var options = shuffle(others.map(function (o) { return o.cap; }).concat([cap.cap]));
      var card = Quiz.h('div', 'q-card');
      card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Повтор · столицы</span>'));
      card.appendChild(Quiz.h('p', 'q-ask', flagByCountry(cap.c) + ' Столица страны <b>' + cap.c + '</b>?'));
      var wrap = Quiz.h('div', 'q-options');
      options.forEach(function (opt) {
        var b = Quiz.h('button', 'opt-btn', opt);
        b.type = 'button';
        b.setAttribute('data-val', opt);
        b.onclick = function () {
          var ok = opt === cap.cap;
          b.className += ok ? ' chosen-right' : ' chosen-wrong';
          Array.prototype.forEach.call(wrap.children, function (btn) { btn.disabled = true; });
          Quiz.feedback(container, ok, cap.cap,
            flagByCountry(cap.c) + ' ' + cap.c + ' — столица <b>' + cap.cap + '</b>' + capNote(cap));
          finish(ok);
        };
        wrap.appendChild(b);
      });
      card.appendChild(wrap);
      container.appendChild(card);
      return;
    }
    var lm = window.LANDMARKS.filter(function (o) { return o.n === parts[1]; })[0];
    if (!lm) { App.removeMistake(qid); finish(true); return; }
    if (parts[0] === 'lmp') {
      var othersP = shuffle(window.LANDMARKS.filter(function (o) { return o.n !== lm.n; })).slice(0, 3);
      var optionsP = shuffle(othersP.map(function (o) { return o.n; }).concat([lm.n]));
      var cardP = Quiz.h('div', 'q-card');
      cardP.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Повтор · места</span>'));
      var phP = Quiz.h('div', 'world-photo-holder');
      window.WorldPhoto.renderPhoto(phP, lm.n);
      cardP.appendChild(phP);
      cardP.appendChild(Quiz.h('p', 'q-ask', 'Что на фото?'));
      var wrapP = Quiz.h('div', 'q-options');
      optionsP.forEach(function (opt) {
        var b = Quiz.h('button', 'opt-btn', opt);
        b.type = 'button';
        b.setAttribute('data-val', opt);
        b.onclick = function () {
          var ok = opt === lm.n;
          b.className += ok ? ' chosen-right' : ' chosen-wrong';
          Array.prototype.forEach.call(wrapP.children, function (btn) { btn.disabled = true; });
          Quiz.feedback(container, ok, lm.n,
            flagByCountry(lm.c) + ' <b>' + lm.n + '</b> · ' + lm.city + ', ' + lm.c + '<br>' + lm.fact);
          finish(ok);
        };
        wrapP.appendChild(b);
      });
      cardP.appendChild(wrapP);
      container.appendChild(cardP);
      return;
    }
    if (parts[0] === 'lmg') {
      var cityPool = window.LANDMARKS.filter(function (o) { return o.n !== lm.n && o.city !== lm.city; });
      var seen = {};
      var cityOthers = shuffle(cityPool).filter(function (o) {
        if (seen[o.city]) return false;
        seen[o.city] = true;
        return true;
      }).slice(0, 3);
      var cityOptions = shuffle(cityOthers.map(function (o) { return o.city; }).concat([lm.city]));
      var cardC = Quiz.h('div', 'q-card');
      cardC.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Повтор · города</span>'));
      cardC.appendChild(Quiz.h('p', 'q-ask', flagByCountry(lm.c) + ' В каком городе или регионе находится <b>' + lm.n + '</b>?'));
      var phC = Quiz.h('div', 'world-photo-holder');
      window.WorldPhoto.renderPhoto(phC, lm.n);
      cardC.appendChild(phC);
      var wrapC = Quiz.h('div', 'q-options');
      cityOptions.forEach(function (opt) {
        var b = Quiz.h('button', 'opt-btn', opt);
        b.type = 'button';
        b.setAttribute('data-val', opt);
        b.onclick = function () {
          var ok = opt === lm.city;
          b.className += ok ? ' chosen-right' : ' chosen-wrong';
          Array.prototype.forEach.call(wrapC.children, function (btn) { btn.disabled = true; });
          Quiz.feedback(container, ok, lm.n, flagByCountry(lm.c) + ' <b>' + lm.n + '</b> · ' + lm.city + ', ' + lm.c + '<br>' + lm.fact);
          finish(ok);
        };
        wrapC.appendChild(b);
      });
      cardC.appendChild(wrapC);
      container.appendChild(cardC);
      return;
    }
    if (parts[0] === 'lmc') {
      var others2 = shuffle(window.LANDMARKS.filter(function (o) { return o.n !== lm.n && o.c !== lm.c; })).slice(0, 3);
      var options2 = shuffle(others2.map(function (o) { return o.n; }).concat([lm.n]));
      var card2 = Quiz.h('div', 'q-card');
      card2.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Повтор · места</span>'));
      card2.appendChild(Quiz.h('p', 'q-ask', 'Какая достопримечательность находится в <b>' + lm.c + '</b>?'));
      var wrap2 = Quiz.h('div', 'q-options');
      options2.forEach(function (opt) {
        var b = Quiz.h('button', 'opt-btn', opt);
        b.type = 'button';
        b.setAttribute('data-val', opt);
        b.onclick = function () {
          var ok = opt === lm.n;
          b.className += ok ? ' chosen-right' : ' chosen-wrong';
          Array.prototype.forEach.call(wrap2.children, function (btn) { btn.disabled = true; });
          Quiz.feedback(container, ok, lm.n, flagByCountry(lm.c) + ' <b>' + lm.n + '</b> · ' + lm.city + ', ' + lm.c + '<br>' + lm.fact);
          finish(ok);
        };
        wrap2.appendChild(b);
      });
      card2.appendChild(wrap2);
      container.appendChild(card2);
      return;
    }
    var others3 = shuffle(window.WORLD.filter(function (o) { return o.c !== lm.c; })).slice(0, 3);
    var options3 = shuffle(others3.map(function (o) { return o.c; }).concat([lm.c]));
    var card3 = Quiz.h('div', 'q-card');
    card3.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Повтор · места</span>'));
    card3.appendChild(Quiz.h('p', 'q-ask', 'В какой стране находится <b>' + lm.n + '</b>?'));
    var ph = Quiz.h('div', 'world-photo-holder');
    window.WorldPhoto.renderPhoto(ph, lm.n);
    card3.appendChild(ph);
    var wrap3 = Quiz.h('div', 'q-options');
    options3.forEach(function (opt) {
      var b = Quiz.h('button', 'opt-btn', opt);
      b.type = 'button';
      b.setAttribute('data-val', opt);
      b.onclick = function () {
        var ok = opt === lm.c;
        b.className += ok ? ' chosen-right' : ' chosen-wrong';
        Array.prototype.forEach.call(wrap3.children, function (btn) { btn.disabled = true; });
        Quiz.feedback(container, ok, lm.n, flagByCountry(lm.c) + ' <b>' + lm.n + '</b> · ' + lm.city + ', ' + lm.c + '<br>' + lm.fact);
        finish(ok);
      };
      wrap3.appendChild(b);
    });
    card3.appendChild(wrap3);
    container.appendChild(card3);
  }

  window.PlacesView = { render: render, renderReview: renderReview, labelOf: labelOf };
  App.registerView('places', { render: render });
})();
