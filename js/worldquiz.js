/* Модуль «Культура»: национальные блюда, танцы, одежда, валюта и флаги 195 стран.
   Режимы: квиз с вариантами, квиз с фото блюда, квиз с вводом ответа, справочник с поиском. */
(function () {
  'use strict';

  var ATTRS = [
    { id: 'd', label: 'Блюдо', ask: 'Национальное блюдо', askRev: 'Какая страна считается родиной блюда' },
    { id: 't', label: 'Танец', ask: 'Народный танец', askRev: 'Родина танца' },
    { id: 'w', label: 'Одежда', ask: 'Элемент традиционной одежды', askRev: 'Родина одежды' },
    { id: 'cur', label: 'Валюта', ask: 'Денежная единица', askRev: 'Страна этой валюты' },
    { id: 'flag', label: 'Флаг', ask: 'Флаг', askRev: 'Какой флаг у страны' }
  ];

  function attrById(id) {
    for (var i = 0; i < ATTRS.length; i++) if (ATTRS[i].id === id) return ATTRS[i];
    return ATTRS[0];
  }
  function val(x, id) { return id === 'flag' ? x.f : x[id]; }
  function pool(id) {
    return window.WORLD.filter(function (x) { return val(x, id); });
  }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function shuffle(a) { return Quiz.shuffle(a); }

  /* Настоящие флаги-картинки: эмодзи-флаги не работают в Windows-браузерах. */
  function flagImg(x, size) {
    return '<img class="flag-img" src="https://flagcdn.com/' + (size || 'w80') + '/' + x.i + '.png" alt="' + x.c + '">';
  }

  /* Фото блюд/танцев/одежды: обложка статьи Википедии, кэш в localStorage. */
  var imgCache = {};
  try { imgCache = JSON.parse(localStorage.getItem('worldImgCache') || '{}'); } catch (e) { imgCache = {}; }
  function saveCache() {
    try { localStorage.setItem('worldImgCache', JSON.stringify(imgCache)); } catch (e) { /* приватный режим */ }
  }
  function wikiTitle(v) {
    return v.replace(/\s*\([^)]*\)/g, '').replace(/[«»"]/g, '').trim();
  }
  function fetchThumb(title) {
    var url = 'https://ru.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(title) +
      '?redirect=true';
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error('404');
      return r.json();
    }).then(function (j) {
      return (j.thumbnail && j.thumbnail.source) || null;
    });
  }
  function validSrc(u) {
    return typeof u === 'string' && /^https:\/\//.test(u) && u.length < 1000;
  }
  function renderPhoto(holder, title) {
    var key = 'w:' + title;
    if (imgCache[key] === null) return;
    var cached = imgCache[key];
    if (cached && !validSrc(cached)) { delete imgCache[key]; saveCache(); cached = null; }
    if (cached) { insert(holder, cached); return; }
    if (typeof fetch !== 'function') return;
    fetchThumb(title).then(function (srcUrl) {
      imgCache[key] = srcUrl; saveCache();
      if (srcUrl && holder.isConnected) insert(holder, srcUrl);
    }).catch(function () { imgCache[key] = null; saveCache(); });
    function insert(h, srcUrl) {
      if (!validSrc(srcUrl)) return;
      var img = document.createElement('img');
      img.className = 'world-photo';
      img.src = srcUrl;
      img.alt = title;
      img.loading = 'lazy';
      h.appendChild(img);
    }
  }

  /* Лояльная проверка текстового ответа: регистр, ё/е, знаки, псевдонимы. */
  function norm(s) {
    return (s || '').toLowerCase()
      .replace(/ё/g, 'е')
      .replace(/[’'`´«»".,()\-–—]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function isRight(user, x, id) {
    var u = norm(user);
    if (u.length < 2) return false;
    var cands = [val(x, id)];
    if (id === 'c' && x.a) cands = cands.concat(x.a);
    for (var i = 0; i < cands.length; i++) {
      var v = norm(cands[i]);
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

  /* ---------- Квиз с вариантами ---------- */
  function runChoice(container, attr, done) {
    var items = pool(attr.id);
    var x = Quiz.pickFresh('culture-' + attr.id + '-choice', items, function (o) { return o.c; });
    var rev = Math.random() < 0.4 && attr.id !== 'flag';
    var qid = attr.id + '|' + x.c;
    var correctVal = rev ? x.c : val(x, attr.id);
    var flagMode = attr.id === 'flag' && !rev;

    var distractors = shuffle(items.filter(function (o) {
      return o !== x && (rev ? true : val(o, attr.id) !== val(x, attr.id));
    })).slice(0, 3);
    var options = shuffle(distractors.map(function (o) {
      return flagMode ? o : (rev ? o.c : val(o, attr.id));
    }).concat([flagMode ? x : correctVal]));

    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Культура · ' + attr.label + '</span>'));
    var photoHolder = Quiz.h('div', 'world-photo-holder');
    if (rev) {
      card.appendChild(Quiz.h('p', 'q-ask', attr.askRev + ' «' + val(x, attr.id) + '»?'));
      renderPhoto(photoHolder, wikiTitle(val(x, attr.id)));
      card.appendChild(photoHolder);
    } else {
      var head = x.c + (flagMode ? '' : ' ' + flagImg(x, 'w40'));
      card.appendChild(Quiz.h('p', 'q-ask', flagMode ? 'Флаг — какая страна?' :
        attr.ask + ' — какая у страны «' + head + '»?'));
    }

    var wrap = Quiz.h('div', 'q-options' + (flagMode ? ' q-options-flags' : ''));
    options.forEach(function (opt) {
      var isObj = flagMode;
      var label = isObj ? flagImg(opt, 'w80') : String(opt);
      var optVal = isObj ? val(opt, 'flag') : opt;
      var b = Quiz.h('button', 'opt-btn' + (isObj ? ' opt-flag' : ''), label);
      b.type = 'button';
      b.setAttribute('data-val', optVal);
      b.onclick = function () {
        var ok = optVal === correctVal;
        b.className += ok ? ' chosen-right' : ' chosen-wrong';
        if (!ok) {
          Array.prototype.forEach.call(wrap.children, function (btn) {
            if (btn.getAttribute('data-val') === correctVal) btn.className += ' chosen-right';
          });
        }
        Quiz.feedback(container, ok, correctVal,
          flagImg(x, 'w40') + ' ' + x.c + ' — ' + attr.label.toLowerCase() + ': <b>' + val(x, attr.id) + '</b>');
        Array.prototype.forEach.call(wrap.children, function (btn) { btn.disabled = true; });
        App.registerAnswer('world', qid, ok, 'Культура', attr.label, 10);
        Quiz.nextBtn(container, 'Следующий вопрос', function () { done(); });
      };
      wrap.appendChild(b);
    });
    card.appendChild(wrap);
    container.appendChild(card);
  }

  /* ---------- Блюда: фото → выбери название ---------- */
  function runDishPhoto(container, done) {
    var dishes = (window.PICS_DISHES && window.PICS_DISHES.length >= 4) ? window.PICS_DISHES : null;
    if (!dishes) { runChoice(container, attrById('d'), done); return; }

    var d = Quiz.pickFresh('culture-dish-photo', dishes, function (o) { return o.n; });
    var sameC = dishes.filter(function (o) { return o.n !== d.n && o.c === d.c; });
    var rest = dishes.filter(function (o) { return o.n !== d.n; });
    var distr = Quiz.pickN(sameC.length >= 3 ? sameC : rest, 3);
    var options = Quiz.shuffle(distr.map(function (o) { return o.n; }).concat([d.n]));
    var wx = window.WORLD.filter(function (o) { return o.d === d.n; })[0] ||
             window.WORLD.filter(function (o) { return o.c === d.c; })[0];

    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Культура · блюдо на фото</span>'));
    card.appendChild(Quiz.h('p', 'q-ask', 'Что на фото?'));
    var ph = Quiz.h('div', 'world-photo-holder');
    card.appendChild(ph);
    renderPhoto(ph, d.w || wikiTitle(d.n));
    var wrap = Quiz.h('div', 'q-options');
    card.appendChild(wrap);
    container.appendChild(card);

    options.forEach(function (opt) {
      var b = Quiz.h('button', 'opt-btn', opt);
      b.type = 'button';
      b.onclick = function () {
        var ok = opt === d.n;
        b.className = 'opt-btn ' + (ok ? 'chosen-right' : 'chosen-wrong');
        if (!ok) {
          Array.prototype.forEach.call(wrap.children, function (x) {
            if (x.innerHTML === d.n) x.className = 'opt-btn chosen-right';
          });
        }
        Array.prototype.forEach.call(wrap.children, function (x) { x.disabled = true; });
        Quiz[ok ? 'ok' : 'fail']();
        var fact = '<b>' + d.n + '</b>' +
          (wx ? ' — ' + flagImg(wx, 'w40') + ' ' + wx.c : (d.c ? ' (' + d.c + ')' : '')) + '. ' + d.d;
        App.registerAnswer('world', 'd|' + (wx ? wx.c : d.n), ok, 'Культура', 'Блюдо', 10);
        Quiz.feedback(container, ok, d.n, fact);
        Quiz.nextBtn(container, 'Следующий вопрос', function () { done(); });
      };
      wrap.appendChild(b);
    });
  }

  /* ---------- Квиз с вводом ответа ---------- */
  function runInput(container, attr, done) {
    var items = pool(attr.id);
    var x = Quiz.pickFresh('culture-' + attr.id + '-input', items, function (o) { return o.c; });
    var rev = Math.random() < 0.45;
    var qid = attr.id + '|' + x.c;
    var answer = rev ? x.c : val(x, attr.id);
    var extra = (x.a && x.a.length) ? ' (принимается также: ' + x.a.join(', ') + ')' : '';

    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Культура · ' + attr.label + ' · ввод</span>'));
    var photoHolder = Quiz.h('div', 'world-photo-holder');
    if (rev) {
      card.appendChild(Quiz.h('p', 'q-ask', attr.askRev + ' «' + val(x, attr.id) + '»?'));
      renderPhoto(photoHolder, wikiTitle(val(x, attr.id)));
      card.appendChild(photoHolder);
    } else {
      card.appendChild(Quiz.h('p', 'q-ask', attr.ask + ' страны ' + flagImg(x, 'w80') + ' <b>' + x.c + '</b> — впишите ответ.'));
    }
    var input = document.createElement('input');
    input.className = 'text-input';
    input.type = 'text';
    input.placeholder = rev ? 'Страна' : 'Ответ';
    input.autocomplete = 'off';
    card.appendChild(input);
    var check = Quiz.h('button', 'primary next-btn', 'Проверить');
    check.type = 'button';
    check.onclick = function () {
      var ok = isRight(input.value, x, rev ? 'c' : attr.id);
      Quiz.feedback(container, ok, answer,
        flagImg(x, 'w40') + ' ' + x.c + ' — ' + attr.label.toLowerCase() + ': <b>' + val(x, attr.id) + '</b>' + extra);
      input.disabled = true;
      App.registerAnswer('world', qid, ok, 'Культура', attr.label, 12);
      Quiz.nextBtn(container, 'Следующий вопрос', function () { done(); });
    };
    card.appendChild(check);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') check.click(); });
    container.appendChild(card);
    input.focus();
  }

  /* ---------- Справочник с поиском ---------- */
  function runRef(container) {
    var search = document.createElement('input');
    search.className = 'text-input';
    search.type = 'text';
    search.placeholder = 'Поиск по стране, блюду, танцу, одежде или валюте';
    search.autocomplete = 'off';
    var list = Quiz.h('div', 'q-card theory-list');
    container.appendChild(search);
    container.appendChild(list);

    function draw() {
      var q = norm(search.value);
      list.innerHTML = '';
      var rows = window.WORLD.filter(function (x) {
        if (!q) return true;
        var hay = norm([x.c].concat(x.a || []).concat([x.d, x.t, x.w, x.cur]).join(' '));
        return hay.indexOf(q) !== -1;
      });
      rows.forEach(function (x) {
        var row = Quiz.h('div', 'deck-row world-row');
        row.innerHTML = flagImg(x, 'w40') + ' <b>' + x.c + '</b><span class="muted">' +
          [x.d ? 'Блюдо: ' + x.d : null, x.t ? 'Танец: ' + x.t : null,
           x.w ? 'Одежда: ' + x.w : null, x.cur ? 'Валюта: ' + x.cur : null]
            .filter(Boolean).join(' · ') + '</span>';
        list.appendChild(row);
      });
      if (!rows.length) list.appendChild(Quiz.h('div', 'muted', 'Ничего не найдено.'));
    }
    search.addEventListener('input', draw);
    draw();
  }

  /* ---------- Общий вид ---------- */
  var attr = ATTRS[0];
  var useInput = false;
  var usePhoto = false;

  function render(container, showRef) {
    Quiz.clear(container);
    if (window.MapView) window.MapView.cleanupMaps();

    var intro = Quiz.h('div', 'q-card intro');
    intro.appendChild(Quiz.h('h1', '', 'Культура мира'));
    intro.appendChild(Quiz.h('p', 'muted',
      'Национальные блюда, танцы, одежда, денежные единицы и флаги всех ' + window.WORLD.length +
      ' стран. Отвечайте выбором из вариантов, по фотографии или вписывайте ответ сами — проверка принимает ' +
      'сокращения, регистр и ё/е.'));
    container.appendChild(intro);

    var tabs = Quiz.h('div', 'q-options');
    ATTRS.forEach(function (a) {
      var n = pool(a.id).length;
      var b = Quiz.h('button', 'chip-btn' + (a.id === attr.id ? ' active' : ''), a.label + ' (' + n + ')');
      b.type = 'button';
      b.onclick = function () { attr = a; render(container); };
      tabs.appendChild(b);
    });
    var refBtn = Quiz.h('button', 'chip-btn', 'Справочник');
    refBtn.type = 'button';
    refBtn.onclick = function () { renderRef(container); };
    tabs.appendChild(refBtn);
    container.appendChild(tabs);

    if (attr.id !== 'flag') {
      var fmts = [['choice', 'Варианты'], ['input', 'Ввод']];
      if (attr.id === 'd') fmts.splice(1, 0, ['photo', 'Фото']);
      var fmtRow = Quiz.h('div', 'q-options');
      fmts.forEach(function (f) {
        var active = (f[0] === 'input') === useInput && !(f[0] === 'photo' && !usePhoto) && !(f[0] !== 'photo' && usePhoto);
        var b = Quiz.h('button', 'chip-btn' + (active ? ' active' : ''), f[1]);
        b.type = 'button';
        b.onclick = function () {
          usePhoto = f[0] === 'photo';
          useInput = f[0] === 'input';
          render(container);
        };
        fmtRow.appendChild(b);
      });
      container.appendChild(fmtRow);
    }

    var holder = Quiz.h('div');
    container.appendChild(holder);
    function next() {
      Quiz.clear(holder);
      if (usePhoto && attr.id === 'd') runDishPhoto(holder, next);
      else if (useInput && attr.id !== 'flag') runInput(holder, attr, next);
      else runChoice(holder, attr, next);
    }
    next();
  }

  function renderRef(container) {
    Quiz.clear(container);
    if (window.MapView) window.MapView.cleanupMaps();
    var intro = Quiz.h('div', 'q-card intro');
    intro.appendChild(Quiz.h('h1', '', 'Культура мира — справочник'));
    intro.appendChild(Quiz.h('p', 'muted',
      'Все ' + window.WORLD.length + ' стран: блюда, танцы, одежда и валюты. Ищите по любому слову.'));
    var back = Quiz.h('button', 'chip-btn', 'Вернуться к квизу');
    back.type = 'button';
    back.onclick = function () { render(container); };
    intro.appendChild(back);
    container.appendChild(intro);
    runRef(container);
  }

  /* ---------- Повтор из колоды ошибок ---------- */
  function labelOf(qid) {
    var parts = (qid || '').split('|');
    if (parts.length !== 2) return qid;
    var x = window.WORLD.filter(function (o) { return o.c === parts[1]; })[0];
    if (!x) return qid;
    if (parts[0] === 'flag') return 'Флаг — ' + x.c;
    var a = attrById(parts[0]);
    return a.label + ' — ' + x.c + ': ' + (val(x, parts[0]) || '');
  }

  function renderReview(container, qid, finish) {
    var parts = (qid || '').split('|');
    var x = window.WORLD.filter(function (o) { return o.c === parts[1]; })[0];
    var attr = attrById(parts[0]);
    if (!x || !val(x, attr.id)) { App.removeMistake(qid); finish(true); return; }

    var items = pool(attr.id);
    var options = shuffle(items.filter(function (o) {
      return o !== x && val(o, attr.id) !== val(x, attr.id);
    }).slice(0, 40)).slice(0, 3).map(function (o) { return val(o, attr.id); }).concat([val(x, attr.id)]);
    shuffle(options);

    var card = Quiz.h('div', 'q-card');
    card.appendChild(Quiz.h('div', 'q-head', '<span class="q-tag">Повтор · ' + attr.label + '</span>'));
    card.appendChild(Quiz.h('p', 'q-ask', flagImg(x, 'w40') + ' ' + attr.ask + ' — какая у страны «' + x.c + '»?'));
    var wrap = Quiz.h('div', 'q-options');
    options.forEach(function (opt) {
      var b = Quiz.h('button', 'opt-btn', opt);
      b.type = 'button';
      b.setAttribute('data-val', opt);
      b.onclick = function () {
        var ok = opt === val(x, attr.id);
        b.className += ok ? ' chosen-right' : ' chosen-wrong';
        if (!ok) {
          Array.prototype.forEach.call(wrap.children, function (btn) {
            if (btn.getAttribute('data-val') === val(x, attr.id)) btn.className += ' chosen-right';

          });
        }
        Array.prototype.forEach.call(wrap.children, function (btn) { btn.disabled = true; });
        Quiz.feedback(container, ok, val(x, attr.id),
          flagImg(x, 'w40') + ' ' + x.c + ' — ' + attr.label.toLowerCase() + ': <b>' + val(x, attr.id) + '</b>');
        finish(ok);
      };
      wrap.appendChild(b);
    });
    card.appendChild(wrap);
    container.appendChild(card);
  }

  window.WorldView = { render: render, renderReview: renderReview, labelOf: labelOf };
  window.WorldPhoto = { renderPhoto: renderPhoto, wikiTitle: wikiTitle, flagImg: flagImg };
  App.registerView('culture', { render: render });
})();
